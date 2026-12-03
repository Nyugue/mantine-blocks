import { Center, Loader, Menu } from "@mantine/core";
import {
	Authenticated,
	useDataProvider,
	useGetIdentity,
	useInvalidate,
	useLogout,
	useMenu,
	usePermissions,
} from "@refinedev/core";
import { IconArrowLeft, IconCircleDot, IconRestore } from "@tabler/icons-react";
import { AppFrame, ShortcutsDialog, useActions } from "mantine-blocks";
import { useResourceFilters } from "mantine-blocks/refine";
import { CommandPalette } from "mantine-blocks/spotlight";
import { parseAsInteger, useQueryState } from "nuqs";
import type { ReactNode } from "react";
import { Outlet, useLocation } from "react-router";
import { backend } from "./backend";
import { type Issue, statuses, type User } from "./data";
import { useRecentIssues } from "./recentIssues";

const docs = [{ items: [{ href: "/", label: "Docs", icon: <IconArrowLeft size="1.2em" /> }] }];

const loading = (
	<Center h="100dvh">
		<Loader />
	</Center>
);

export default function TrackerFrame() {
	return (
		<Authenticated key="tracker" loading={loading}>
			<SignedIn>
				<Frame />
			</SignedIn>
		</Authenticated>
	);
}

function SignedIn({ children }: { children: ReactNode }) {
	const identity = useGetIdentity<User>();
	const permissions = usePermissions({});

	return identity.isPending || permissions.isPending ? loading : children;
}

function Frame() {
	const { menuItems } = useMenu();
	const { pathname } = useLocation();
	const invalidate = useInvalidate();
	const { data: me } = useGetIdentity<User>();
	const { mutateAsync: logout } = useLogout();

	const dataProvider = useDataProvider();
	const issueFilters = useResourceFilters({ resource: "issues" });
	const [, setIssueId] = useQueryState("issue", parseAsInteger.withOptions({ history: "push" }));
	const [recentIssues] = useRecentIssues();

	const issueOption = ({ id, title, status }: Pick<Issue, "id" | "title" | "status">) => ({
		id: String(id),
		name: title,
		description: statuses[status],
		icon: <IconCircleDot size="1em" />,
	});

	const searchIssues = async (query: string) => {
		const { data } = await dataProvider().getList<Issue>({
			resource: "issues",
			pagination: { currentPage: 1, pageSize: 8 },
			filters: issueFilters({ search: query }),
		});

		return data.map(issueOption);
	};

	const navigation = [
		{
			items: menuItems.map(({ route = "", label = "", icon, meta }) => ({
				href: route,
				matchPath: meta?.matchPath,
				label,
				icon,
			})),
		},
	];

	const resetData = () => {
		backend.reset();
		void invalidate({ invalidates: ["all"] });
	};

	useActions([
		{
			id: "reset-demo-data",
			label: "Reset demo data",
			group: "Demo",
			icon: <IconRestore size="1em" />,
			run: resetData,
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
			userMenu={
				me && {
					user: me,
					onSignOut: () => logout(),
					children: (
						<Menu.Item leftSection={<IconRestore size="1em" />} onClick={resetData}>
							Reset demo data
						</Menu.Item>
					),
				}
			}
		>
			<Outlet />
			<ShortcutsDialog />
		</AppFrame>
	);
}
