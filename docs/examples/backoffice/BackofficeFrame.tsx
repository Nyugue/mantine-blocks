import { Button, Menu } from "@mantine/core";
import { IconArrowLeft, IconBuildingStore, IconHistory, IconLayoutDashboard, IconRestore } from "@tabler/icons-react";
import { AppFrame, ResourcePalette, ShortcutsDialog, SystemBanner, useActions } from "mantine-blocks";
import { Outlet, useLocation } from "react-router";
import { backend } from "./backend";
import { customerStatuses, me } from "./data";
import { customerPage } from "./resources";

const navigation = [
	{
		items: [
			{ href: "/examples/backoffice", label: "Overview", icon: <IconLayoutDashboard size={18} /> },
			{ href: "/examples/backoffice/customers", label: "Customers", icon: <IconBuildingStore size={18} /> },
			{ href: "/examples/backoffice/audit-log", label: "Audit log", icon: <IconHistory size={18} /> },
		],
	},
];

const docs = [{ items: [{ href: "/", label: "Docs", icon: <IconArrowLeft size="1.2em" /> }] }];

export default function BackofficeFrame() {
	const { pathname } = useLocation();

	const searchCustomers = async (query: string) => {
		const { records } = await backend.customers.list({
			where: { or: ["name", "email", "id"].map((field) => ({ field, operator: "contains", value: query })) },
			page: 1,
			pageSize: 8,
		});

		return records.map(({ id, name, status }) => ({
			id,
			name,
			description: customerStatuses[status],
			icon: <IconBuildingStore size="1em" />,
			href: customerPage(id),
		}));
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
			title="Back office"
			sections={navigation}
			bottomSections={docs}
			currentPath={pathname}
			storageKey="mantine-blocks:backoffice:sidebar"
			search={<ResourcePalette recordsLabel="Customers" search={searchCustomers} />}
			userMenu={{
				user: me,
				children: (
					<Menu.Item leftSection={<IconRestore size="1em" />} onClick={backend.reset}>
						Reset demo data
					</Menu.Item>
				),
			}}
			banner={
				<SystemBanner
					kind="environment"
					action={
						<Button size="compact-sm" variant="subtle" color="info" onClick={backend.reset}>
							Reset data
						</Button>
					}
				>
					Demo data: what you change stays in this browser.
				</SystemBanner>
			}
		>
			<Outlet />
			<ShortcutsDialog />
		</AppFrame>
	);
}
