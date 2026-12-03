import { Button, Menu } from "@mantine/core";
import { useDataProvider, useInvalidate, useMenu } from "@refinedev/core";
import { IconArrowLeft, IconBuildingStore, IconRestore } from "@tabler/icons-react";
import { AppFrame, ShortcutsDialog, SystemBanner, useActions } from "mantine-blocks";
import { useResourceFilters } from "mantine-blocks/refine";
import { CommandPalette } from "mantine-blocks/spotlight";
import { Outlet, useLocation, useNavigate } from "react-router";
import { backend } from "./backend";
import { type Customer, customerStatuses, me } from "./data";

const docs = [{ items: [{ href: "/", label: "Docs", icon: <IconArrowLeft size="1.2em" /> }] }];

export default function BackofficeFrame() {
	const { menuItems } = useMenu();
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const invalidate = useInvalidate();
	const dataProvider = useDataProvider();
	const customerFilters = useResourceFilters({ resource: "customers" });

	const navigation = [{ items: menuItems.map(({ route = "", label = "", icon }) => ({ href: route, label, icon })) }];

	const searchCustomers = async (query: string) => {
		const { data } = await dataProvider().getList<Customer>({
			resource: "customers",
			pagination: { currentPage: 1, pageSize: 8 },
			filters: customerFilters({ search: query }),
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
		<AppFrame
			title="Back office"
			sections={navigation}
			bottomSections={docs}
			currentPath={pathname}
			storageKey="mantine-blocks:backoffice:sidebar"
			search={
				<CommandPalette
					recordsLabel="Customers"
					search={searchCustomers}
					onSelectRecord={(customer) => navigate(`/examples/backoffice/customers/${customer.id}`)}
				/>
			}
			userMenu={{
				user: me,
				children: (
					<Menu.Item leftSection={<IconRestore size="1em" />} onClick={resetData}>
						Reset demo data
					</Menu.Item>
				),
			}}
		>
			<SystemBanner
				kind="environment"
				action={
					<Button size="compact-sm" variant="subtle" color="info" onClick={resetData}>
						Reset data
					</Button>
				}
			>
				Demo data: what you change stays in this browser.
			</SystemBanner>
			<Outlet />
			<ShortcutsDialog />
		</AppFrame>
	);
}
