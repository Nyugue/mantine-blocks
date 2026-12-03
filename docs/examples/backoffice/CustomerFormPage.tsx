import { Stack } from "@mantine/core";
import { PageHeader } from "mantine-blocks";
import { SchemaForm } from "mantine-blocks/refine";
import { useParams } from "react-router";
import { customerFields, customerSchema, customerSections } from "./customerFields";
import { me } from "./data";

const newCustomer = { plan: "team", seats: 5, ownerId: me.id };

export function meta() {
	return [{ title: "Customer | Back office example | Mantine blocks" }];
}

export default function CustomerFormPage() {
	const { id } = useParams();

	return (
		<Stack gap="lg">
			<PageHeader title={id ? "Edit customer" : "New customer"} />
			<SchemaForm
				resource="customers"
				id={id}
				schema={customerSchema}
				fields={customerFields}
				sections={customerSections}
				defaultValues={newCustomer}
				submitLabel="Create customer"
			/>
		</Stack>
	);
}
