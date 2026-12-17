import { IconCurrencyDollar, IconUserPlus } from "@tabler/icons-react";
import { type DashboardDefinition, ResourceTable } from "mantine-admin-kit";
import { Panel } from "mantine-blocks";

const paid = { status_neq: "cancelled" };

export const dashboards: DashboardDefinition[] = [
	{
		name: "sales",
		label: "Sales",
		icon: <IconCurrencyDollar size={18} />,
		metrics: [
			{ label: "Revenue", resource: "orders", sum: "total", period: "date", filter: paid, compare: true },
			{ label: "Orders", resource: "orders", period: "date", filter: paid, compare: true },
			{ label: "Revenue per day", type: "area", resource: "orders", sum: "total", period: "date", filter: paid },
		],
		children: (
			<Panel title="Pending orders" bodyPadding={0}>
				<ResourceTable resource="orders" filter={{ status: "ordered" }} omit={["status", "returned"]} />
			</Panel>
		),
	},
	{
		name: "growth",
		label: "Growth",
		group: "Catalog",
		icon: <IconUserPlus size={18} />,
		metrics: [
			{ label: "New customers", resource: "customers", period: "first_seen", compare: true },
			{ label: "Pending reviews", resource: "reviews", filter: { status: "pending" } },
			{ label: "New customers per day", type: "area", resource: "customers", period: "first_seen" },
		],
	},
];
