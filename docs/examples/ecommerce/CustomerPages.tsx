import type { Customer } from "data-generator-retail";
import { DataTable, List, ResourceFilterBar, useCreatePath } from "mantine-admin-kit";
import { UserChip } from "mantine-blocks";
import { useRedirect } from "ra-core";

export const segments = [
	{ value: "collector", label: "Collector" },
	{ value: "compulsive", label: "Compulsive" },
	{ value: "ordered_once", label: "Ordered once" },
	{ value: "regular", label: "Regular" },
	{ value: "returns", label: "Returns" },
	{ value: "reviewer", label: "Reviewer" },
];

const fullName = (customer: Customer) => `${customer.first_name} ${customer.last_name}`;

export function CustomerList() {
	const createPath = useCreatePath();
	const redirect = useRedirect();

	return (
		<List>
			<ResourceFilterBar />
			<DataTable onRowClick={({ record }) => redirect("show", "customers", record.id)}>
				<DataTable.Col
					source="last_name"
					label="Name"
					href={(customer: Customer) => createPath({ resource: "customers", id: customer.id, type: "show" })}
					render={(customer: Customer) => <UserChip user={{ name: fullName(customer), avatarUrl: customer.avatar }} />}
				/>
				<DataTable.Col source="last_seen" type="date" />
				<DataTable.Col source="nb_orders" label="Orders" type="number" />
				<DataTable.Col source="total_spent" type="money" />
				<DataTable.Col source="latest_purchase" type="date" />
				<DataTable.Col source="has_newsletter" label="Newsletter" type="checkbox" disableSort />
				<DataTable.Col source="groups" label="Segments" type="multienum" options={segments} disableSort />
			</DataTable>
		</List>
	);
}
