import { Center, Loader, Menu } from "@mantine/core";
import {
	IconArrowLeft,
	IconCircleDot,
	IconLayoutKanban,
	IconListDetails,
	IconRestore,
	IconSettings,
} from "@tabler/icons-react";
import { AppFrame, CommandPalette, ShortcutsDialog, useActions } from "mantine-blocks";
import { parseAsInteger, useQueryState } from "nuqs";
import { Navigate, Outlet, useLocation } from "react-router";
import { auth, backend } from "./backend";
import { type Issue, statuses, type User } from "./data";
import { useRecentIssues } from "./recentIssues";
import { useMe, useUserId } from "./resources";

const navigation = [
	{
		items: [
			{ href: "/examples/tracker/issues", label: "Issues", icon: <IconListDetails size={18} /> },
			{ href: "/examples/tracker/board", label: "Board", icon: <IconLayoutKanban size={18} /> },
			{
				href: "/examples/tracker/settings/members",
				matchPath: "/examples/tracker/settings",
				label: "Settings",
				icon: <IconSettings size={18} />,
			},
		],
	},
];

const docs = [{ items: [{ href: "/", label: "Docs", icon: <IconArrowLeft size="1.2em" /> }] }];

const loading = (
	<Center h="100dvh">
		<Loader />
	</Center>
);

export default function TrackerFrame() {
	const userId = useUserId();
	const me = useMe();

	if (!userId) return <Navigate to="/examples/tracker/sign-in" replace />;

	return me ? <Frame me={me} /> : loading;
}

function Frame({ me }: { me: User }) {
	const { pathname } = useLocation();
	const [, setIssueId] = useQueryState("issue", parseAsInteger.withOptions({ history: "push" }));
	const [recentIssues] = useRecentIssues();

	const issueOption = ({ id, title, status }: Pick<Issue, "id" | "title" | "status">) => ({
		id: String(id),
		name: title,
		description: statuses[status],
		icon: <IconCircleDot size="1em" />,
	});

	const searchIssues = async (query: string) => {
		const { records } = await backend.issues.list({
			where: { field: "title", operator: "contains", value: query },
			page: 1,
			pageSize: 8,
		});

		return records.map(issueOption);
	};

	useActions([
		{
			id: "reset-demo-data",
			label: "Reset demo data",
			group: "Demo",
			icon: <IconRestore size="1em" />,
			run: backend.reset,
		},
	]);

	return (
		<AppFrame
			title="Tracker"
			sections={navigation}
			bottomSections={docs}
			currentPath={pathname}
			search={
				<CommandPalette
					recordsLabel="Issues"
					search={searchIssues}
					recents={recentIssues.map(issueOption)}
					onSelectRecord={(issue) => setIssueId(Number(issue.id))}
				/>
			}
			userMenu={{
				user: me,
				onSignOut: auth.signOut,
				children: (
					<Menu.Item leftSection={<IconRestore size="1em" />} onClick={backend.reset}>
						Reset demo data
					</Menu.Item>
				),
			}}
		>
			<Outlet />
			<ShortcutsDialog />
		</AppFrame>
	);
}
