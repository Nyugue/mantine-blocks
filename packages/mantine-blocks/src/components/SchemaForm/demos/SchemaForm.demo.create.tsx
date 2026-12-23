import type { MantineDemo } from "@mantinex/demo";
import type { FieldDefinition } from "../../../core/filters";
import { SchemaForm } from "../SchemaForm";

const customerFields: FieldDefinition[] = [
	{ name: "name", label: "Name", type: "text", required: true },
	{ name: "email", label: "Email", type: "email", required: true, placeholder: "name@company.example" },
	{ name: "seats", label: "Seats", type: "number", min: 1, max: 500 },
	{ name: "startsOn", label: "Starts on", type: "date", min: "2026-01-01" },
	{ name: "trial", label: "Start with a trial", type: "checkbox" },
	{
		name: "trialDays",
		label: "Trial days",
		type: "number",
		required: true,
		min: 1,
		max: 90,
		visibleWhen: (values) => values.trial === true,
	},
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Demo() {
	return (
		<SchemaForm
			mode="create"
			cols={2}
			fullWidth={["name"]}
			sections={customerFields}
			defaultValues={{ seats: 5, trial: false }}
			submitLabel="Create customer"
			onCancel={() => {}}
			onSubmit={() => wait(800)}
		/>
	);
}

const code = `
import { SchemaForm } from "mantine-blocks";

const customerFields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true, placeholder: "name@company.example" },
  { name: "seats", label: "Seats", type: "number", min: 1, max: 500 },
  { name: "startsOn", label: "Starts on", type: "date", min: "2026-01-01" },
  { name: "trial", label: "Start with a trial", type: "checkbox" },
  {
    name: "trialDays",
    label: "Trial days",
    type: "number",
    required: true,
    min: 1,
    max: 90,
    visibleWhen: (values) => values.trial === true,
  },
];

function Demo() {
  return (
    <SchemaForm
      mode="create"
      cols={2}
      fullWidth={["name"]}
      sections={customerFields}
      defaultValues={{ seats: 5, trial: false }}
      submitLabel="Create customer"
      onCancel={close}
      onSubmit={(values) => api.customers.create(values)}
    />
  );
}
`;

export const create: MantineDemo = { type: "code", component: Demo, code };
