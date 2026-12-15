import { IconCurrencyDollar, IconMessage, IconShoppingCart, IconUserPlus } from "@tabler/icons-react";
import { ResourceDashboard, ResourceTable } from "mantine-admin-kit";
import { Panel } from "mantine-blocks";
import { ListBase } from "ra-core";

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
				{
					label: "Orders",
					icon: <IconShoppingCart size={18} />,
					resource: "orders",
					period: "date",
					filter: paid,
					compare: true,
				},
				{
					label: "New customers",
					icon: <IconUserPlus size={18} />,
					resource: "customers",
					period: "first_seen",
					compare: true,
				},
				{
					label: "Pending reviews",
					icon: <IconMessage size={18} />,
					resource: "reviews",
					filter: { status: "pending" },
				},
				{ label: "Revenue per day", type: "area", resource: "orders", sum: "total", period: "date", filter: paid },
			]}
		>
			<Panel title="Pending orders" bodyPadding={0}>
				<ListBase
					resource="orders"
					filter={{ status: "ordered" }}
					sort={{ field: "date", order: "DESC" }}
					disableSyncWithLocation
				>
					<ResourceTable omit={["status", "returned"]} bulkActionButtons={false} withTableBorder={false} />
				</ListBase>
			</Panel>
		</ResourceDashboard>
	);
}
