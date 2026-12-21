import { IconUserPlus } from "@tabler/icons-react";
import { type DashboardDefinition, ResourceDashboard, type ResourceMetric, ResourceTable } from "mantine-admin-kit";
import { Panel } from "mantine-blocks";

const paid = { status_neq: "cancelled" };

const salesMetrics: ResourceMetric[] = [
	{ label: "Revenue", resource: "orders", sum: "total", period: "date", filter: paid, compare: true },
	{ label: "Orders", resource: "orders", period: "date", filter: paid, compare: true },
	{ label: "Revenue per day", type: "area", resource: "orders", sum: "total", period: "date", filter: paid },
];

export function SalesDashboard() {
	return (
		<ResourceDashboard storageKey="mantine-admin-kit.dashboard.sales" metrics={salesMetrics}>
			<Panel title="Pending orders" bodyPadding={0}>
				<ResourceTable resource="orders" filter={{ status: "ordered" }} omit={["status"]} />
			</Panel>
		</ResourceDashboard>
	);
}

export const dashboards: DashboardDefinition[] = [
	{
		name: "growth",
		label: "Growth",
		icon: <IconUserPlus />,
		metrics: [
			{ label: "New customers", resource: "customers", period: "first_seen", compare: true },
			{ label: "Pending reviews", resource: "reviews", filter: { status: "pending" } },
			{ label: "New customers per day", type: "area", resource: "customers", period: "first_seen" },
		],
	},
];
