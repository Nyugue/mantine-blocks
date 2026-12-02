import { AppShell, Burger, Button, Group, Menu, Text } from "@mantine/core";
import { useDataProvider, useInvalidate, useMenu } from "@refinedev/core";
import { IconArrowLeft, IconBuildingStore, IconRestore, IconSearch } from "@tabler/icons-react";
import {
	ShortcutHint,
	ShortcutsDialog,
	SidebarNav,
	SystemBanner,
	UserMenu,
	useActions,
	useAppFrame,
} from "mantine-blocks";
import { CommandPalette } from "mantine-blocks/spotlight";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { backend } from "./backend";
import { type Customer, customerStatuses, me } from "./data";

export default function BackofficeFrame() {
	const frame = useAppFrame({ storageKey: "mantine-blocks:backoffice:sidebar" });
	const { menuItems } = useMenu();
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const invalidate = useInvalidate();
	const dataProvider = useDataProvider();

	const navigation = [{ items: menuItems.map(({ route = "", label = "", icon }) => ({ href: route, label, icon })) }];

	const searchCustomers = async (query: string) => {
		const { data } = await dataProvider().getList<Customer>({
			resource: "customers",
			pagination: { currentPage: 1, pageSize: 8 },
			meta: { search: query },
		});

		return data.map(({ id, name, status }) => ({
			id,
			name,
			description: customerStatuses[status],
			icon: <IconBuildingStore size="1em" />,
		}));
	};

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
							Mantine-blocks example back office
						</Text>
					</Group>
					<Group gap="sm" wrap="nowrap">
						<CommandPalette
							navigation={navigation}
							recordsLabel="Customers"
							search={searchCustomers}
							onSelectRecord={(customer) => navigate(`/examples/backoffice/customers/${customer.id}`)}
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
						<UserMenu user={me}>
							<Menu.Item leftSection={<IconRestore size="1em" />} onClick={resetData}>
								Reset demo data
							</Menu.Item>
						</UserMenu>
					</Group>
				</Group>
			</AppShell.Header>

			<AppShell.Navbar p="sm">
				<SidebarNav sections={navigation} currentPath={pathname} {...frame.nav} />
			</AppShell.Navbar>

			<AppShell.Main>
				<SystemBanner
					kind="environment"
					action={
						<Button size="compact-sm" variant="subtle" color="info" onClick={resetData}>
							Reset
						</Button>
					}
				>
					Demo data: what you change stays in this browser.
				</SystemBanner>
				<Outlet />
			</AppShell.Main>

			<ShortcutsDialog />
		</AppShell>
	);
}
