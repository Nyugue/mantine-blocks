import { IconCurrencyDollar, IconUserPlus } from "@tabler/icons-react";
import { ResourceDashboard, ResourceTable } from "mantine-admin-kit";
import { Panel } from "mantine-blocks";

const paid = { status_neq: "cancelled" };

export function Dashboard() {
	return (
		<ResourceDashboard
			metrics={[
				{
					label: "Revenue",
					icon: <IconCurrencyDollar size={18} />,
					resource: "orders",
					sum: "total",
					period: "date",
					filter: paid,
					compare: true,
				},
				{ label: "Orders", resource: "orders", period: "date", filter: paid, compare: true },
				{
					label: "New customers",
					icon: <IconUserPlus size={18} />,
					resource: "customers",
					period: "first_seen",
					compare: true,
				},
				{ label: "Pending reviews", resource: "reviews", filter: { status: "pending" } },
				{ label: "Revenue per day", type: "area", resource: "orders", sum: "total", period: "date", filter: paid },
			]}
		>
			<Panel title="Pending orders" bodyPadding={0}>
				<ResourceTable resource="orders" filter={{ status: "ordered" }} omit={["status", "returned"]} />
			</Panel>
		</ResourceDashboard>
	);
}
