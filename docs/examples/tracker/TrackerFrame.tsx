import { AppShell, Burger, Button, Center, Group, Loader, Menu, Text } from "@mantine/core";
import {
	Authenticated,
	useDataProvider,
	useGetIdentity,
	useInvalidate,
	useLogout,
	useMenu,
	usePermissions,
} from "@refinedev/core";
import { IconArrowLeft, IconCircleDot, IconRestore, IconSearch } from "@tabler/icons-react";
import { ShortcutHint, ShortcutsDialog, SidebarNav, UserMenu, useActions, useAppFrame } from "mantine-blocks";
import { CommandPalette } from "mantine-blocks/spotlight";
import { parseAsInteger, useQueryState } from "nuqs";
import type { ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { backend } from "./backend";
import { type Issue, statuses, type User } from "./data";
import { useRecentIssues } from "./recentIssues";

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
	const frame = useAppFrame();
	const { menuItems } = useMenu();
	const { pathname } = useLocation();
	const invalidate = useInvalidate();
	const { data: me } = useGetIdentity<User>();
	const { mutateAsync: logout } = useLogout();

	const dataProvider = useDataProvider();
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
			meta: { search: query },
		});

		return data.map(issueOption);
	};

	const navigation = [{ items: menuItems.map(({ route = "", label = "", icon }) => ({ href: route, label, icon })) }];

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
		<AppShell header={{ height: 56 }} navbar={frame.navbar} resize={frame.resize} padding="md">
			<AppShell.Header>
				<Group h="100%" px="md" justify="space-between" wrap="nowrap">
					<Group gap="sm" wrap="nowrap" miw={0}>
						<Burger {...frame.burger} />
						<Text fw={700} truncate>
							Mantine-blocks example issue tracker
						</Text>
					</Group>
					<Group gap="sm" wrap="nowrap">
						<CommandPalette
							navigation={navigation}
							recordsLabel="Issues"
							search={searchIssues}
							recents={recentIssues.map(issueOption)}
							onSelectRecord={(issue) => setIssueId(Number(issue.id))}
						>
							<Button
								variant="default"
								size="xs"
								leftSection={<IconSearch size="1em" />}
								rightSection={<ShortcutHint keys="mod+K" />}
							>
								Search
							</Button>
						</CommandPalette>
						<Button component={Link} to="/" variant="subtle" size="xs" leftSection={<IconArrowLeft size={16} />}>
							Docs
						</Button>
						{me && (
							<UserMenu user={me} onSignOut={() => logout()}>
								<Menu.Item leftSection={<IconRestore size="1em" />} onClick={resetData}>
									Reset demo data
								</Menu.Item>
							</UserMenu>
						)}
					</Group>
				</Group>
			</AppShell.Header>

			<AppShell.Navbar p="sm">
				<SidebarNav sections={navigation} currentPath={pathname} {...frame.nav} />
			</AppShell.Navbar>

			<AppShell.Main>
				<Outlet />
			</AppShell.Main>

			<ShortcutsDialog />
		</AppShell>
	);
}
