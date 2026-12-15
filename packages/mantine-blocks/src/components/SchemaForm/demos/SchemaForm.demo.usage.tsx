import type { MantineDemo } from "@mantinex/demo";
import { z } from "zod";
import type { FieldDefinition } from "../../../core/filters";
import { SchemaForm } from "../SchemaForm";

const fields: FieldDefinition[] = [
	{ name: "name", label: "Name", type: "text" },
	{ name: "email", label: "Billing email", type: "email", description: "Invoices and receipts go here" },
	{
		name: "plan",
		label: "Plan",
		type: "enum",
		options: [
			{ value: "starter", label: "Starter" },
			{ value: "team", label: "Team" },
			{ value: "business", label: "Business" },
		],
	},
	{ name: "seats", label: "Seats", type: "number" },
];

const schema = z.object({
	name: z.string().trim().min(1, "Enter the company name"),
	email: z.email("Enter a billing email"),
	plan: z.enum(["starter", "team", "business"], "Pick a plan"),
	seats: z.number("Enter the number of seats").int().min(1, "Keep at least 1 seat"),
});

const customer = { id: "cus_8f2KqL", name: "Acme Logistics", email: "billing@acme.example", plan: "team", seats: 12 };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function save(values: z.output<typeof schema>) {
	await wait(800);

	if (values.name === "Orbit Labs") {
		throw Object.assign(new Error("Couldn't save the customer"), {
			errors: { name: "Another customer has this name" },
		});
	}
}

function Demo() {
	return (
		<SchemaForm
			schema={schema}
			fields={fields}
			sections={[
				{ title: "Company", description: "Shown on invoices", fields: ["name", "email"] },
				{ title: "Subscription", fields: ["plan", "seats"] },
			]}
			defaultValues={customer}
			onSubmit={save}
		/>
	);
}

const code = `
import { SchemaForm } from "mantine-blocks";
import { z } from "zod";

const plans = [
  { value: "starter", label: "Starter" },
  { value: "team", label: "Team" },
  { value: "business", label: "Business" },
];

const customer = { id: "cus_8f2KqL", name: "Acme Logistics", email: "billing@acme.example", plan: "team", seats: 12 };

const fields = [
  { name: "name", label: "Name", type: "text" },
  { name: "email", label: "Billing email", type: "email", description: "Invoices and receipts go here" },
  { name: "plan", label: "Plan", type: "enum", options: plans },
  { name: "seats", label: "Seats", type: "number" },
];

const schema = z.object({
  name: z.string().trim().min(1, "Enter the company name"),
  email: z.email("Enter a billing email"),
  plan: z.enum(["starter", "team", "business"], "Pick a plan"),
  seats: z.number("Enter the number of seats").int().min(1, "Keep at least 1 seat"),
});

// Saving "Orbit Labs" fails with an error on the name
async function save(values: z.output<typeof schema>) {
  const response = await fetch(\`/api/customers/\${customer.id}\`, { method: "PATCH", body: JSON.stringify(values) });

  if (!response.ok) {
    const { message, errors } = await response.json();
    throw Object.assign(new Error(message), { errors });
  }
}

function Demo() {
  return (
    <SchemaForm
      schema={schema}
      fields={fields}
      sections={[
        { title: "Company", description: "Shown on invoices", fields: ["name", "email"] },
        { title: "Subscription", fields: ["plan", "seats"] },
      ]}
      defaultValues={customer}
      onSubmit={save}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
