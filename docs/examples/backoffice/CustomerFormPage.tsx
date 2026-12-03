import { Stack } from "@mantine/core";
import { useList } from "@refinedev/core";
import { PageHeader } from "mantine-blocks";
import { RefineForm } from "mantine-blocks/refine";
import { useParams } from "react-router";
import { customerSchema, customerSections, useCustomerFields } from "./customerFields";
import { me, type Staff } from "./data";

const newCustomer = { plan: "team", seats: 5, ownerId: me.id };

export function meta() {
	return [{ title: "Customer | Back office example | Mantine blocks" }];
}

export default function CustomerFormPage() {
	const { id } = useParams();
	const { result: staff } = useList<Staff>({ resource: "staff", pagination: { mode: "off" } });
	const fields = useCustomerFields(staff.data);

	return (
		<Stack gap="lg">
			<PageHeader title={id ? "Edit customer" : "New customer"} />
			<RefineForm
				resource="customers"
				id={id}
				schema={customerSchema}
				fields={fields}
				sections={customerSections}
				defaultValues={newCustomer}
				submitLabel="Create customer"
			/>
		</Stack>
	);
}
