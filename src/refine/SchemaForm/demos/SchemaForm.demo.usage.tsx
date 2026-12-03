import type { MantineDemo } from "@mantinex/demo";
import { type BaseRecord, type DataProvider, Refine } from "@refinedev/core";
import { z } from "zod";
import type { FieldDefinition } from "../../../core/filters";
import { SchemaForm } from "../SchemaForm";

const fields: FieldDefinition[] = [
	{ name: "name", label: "Name", type: "text" },
	{ name: "email", label: "Billing email", type: "text" },
	{ name: "seats", label: "Seats", type: "number" },
];

const schema = z.object({
	name: z.string().trim().min(1, "Enter the company name"),
	email: z.email("Enter a billing email"),
	seats: z.number("Enter the number of seats").int().min(1, "Keep at least 1 seat"),
});

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let customer: BaseRecord = { id: "cus_8f2KqL", name: "Acme Logistics", email: "billing@acme.example", seats: 12 };

const dataProvider = {
	getOne: async () => {
		await wait(400);
		return { data: customer };
	},
	update: async ({ variables }) => {
		await wait(800);
		customer = { ...customer, ...(variables as object) };
		return { data: customer };
	},
} as Partial<DataProvider> as DataProvider;

function Demo() {
	return (
		<Refine
			dataProvider={dataProvider}
			resources={[{ name: "customers" }]}
			options={{ disableTelemetry: true, redirect: { afterEdit: false } }}
		>
			<SchemaForm
				resource="customers"
				id="cus_8f2KqL"
				schema={schema}
				fields={fields}
				sections={[
					{ title: "Company", fields: ["name", "email"] },
					{ title: "Subscription", fields: ["seats"] },
				]}
			/>
		</Refine>
	);
}

const code = `
import { SchemaForm } from "mantine-blocks/refine";
import { z } from "zod";

const fields = [
  { name: "name", label: "Name", type: "text" },
  { name: "email", label: "Billing email", type: "text" },
  { name: "seats", label: "Seats", type: "number" },
];

const schema = z.object({
  name: z.string().trim().min(1, "Enter the company name"),
  email: z.email("Enter a billing email"),
  seats: z.number("Enter the number of seats").int().min(1, "Keep at least 1 seat"),
});

// Inside <Refine>. Without an id, it creates a record, or edits the route's record on an edit route.
function EditCustomer({ id }: { id: string }) {
  return (
    <SchemaForm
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
