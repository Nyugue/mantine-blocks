import type { MantineDemo } from "@mantinex/demo";
import { z } from "zod";
import type { FieldDefinition } from "../../../core/filters";
import { defineResource, ResourceProvider } from "../../../shared/resources";
import { ResourceForm } from "../ResourceForm";

const fields: FieldDefinition[] = [
	{ name: "name", label: "Name", type: "text", required: true },
	{ name: "email", label: "Billing email", type: "text", required: true },
	{ name: "seats", label: "Seats", type: "number", required: true },
];

const schema = z.object({
	email: z.email("Enter a billing email"),
	seats: z.number().int().min(1, "Keep at least 1 seat"),
});

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let customer = { id: "cus_8f2KqL", name: "Acme Logistics", email: "billing@acme.example", seats: 12 };

const customers = defineResource({
	name: "customers",
	data: {
		get: async () => {
			await wait(400);
			return [customer];
		},
		update: async (_id, values) => {
			await wait(800);
			customer = { ...customer, ...values };
			return customer;
		},
	},
});

const resources = [customers];

function Demo() {
	return (
		<ResourceProvider resources={resources}>
			<DemoForm />
		</ResourceProvider>
	);
}

function DemoForm() {
	return (
		<ResourceForm
			resource="customers"
			id="cus_8f2KqL"
			schema={schema}
			fields={fields}
			sections={[
				{ title: "Company", fields: ["name", "email"] },
				{ title: "Subscription", fields: ["seats"] },
			]}
		/>
	);
}

const code = `
import { defineResource, ResourceForm } from "mantine-blocks";
import { z } from "zod";

const customers = defineResource({
  name: "customers",
  data: {
    get: (ids) => api.customers.byIds(ids),
    create: (values) => api.customers.create(values),
    update: (id, values) => api.customers.update(id, values),
  },
});

// Registered once, in <BlocksProvider resources={[customers]}>

const fields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "email", label: "Billing email", type: "text", required: true },
  { name: "seats", label: "Seats", type: "number", required: true },
];

// Optional: what the fields can't say
const schema = z.object({
  email: z.email("Enter a billing email"),
  seats: z.number().int().min(1, "Keep at least 1 seat"),
});

// Without an id, it creates a record
function EditCustomer({ id }: { id: string }) {
  return (
    <ResourceForm
      resource="customers"
      id={id}
      schema={schema}
      fields={fields}
      sections={[
        { title: "Company", fields: ["name", "email"] },
        { title: "Subscription", fields: ["seats"] },
      ]}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
