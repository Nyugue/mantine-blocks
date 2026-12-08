import { Stack } from "@mantine/core";
import { PageHeader, ResourceForm } from "mantine-blocks";
import { useNavigate, useParams } from "react-router";
import { customerSchema, customerSections } from "./customerFields";
import { me } from "./data";
import { customerPage } from "./resources";

const newCustomer = { plan: "team", seats: 5, ownerId: me.id };

export function meta() {
	return [{ title: "Customer | Back office example | Mantine blocks" }];
}

export default function CustomerFormPage() {
	const { id } = useParams();
	const navigate = useNavigate();

	return (
		<Stack gap="lg">
			<PageHeader title={id ? "Edit customer" : "New customer"} />
			<ResourceForm
				resource="customers"
				id={id}
				schema={customerSchema}
				sections={customerSections}
				columns={2}
				defaultValues={newCustomer}
				submitLabel="Create customer"
				savedMessage="Customer saved"
				onSaved={(customer) => navigate(customerPage(String(customer.id)))}
			/>
		</Stack>
	);
}
