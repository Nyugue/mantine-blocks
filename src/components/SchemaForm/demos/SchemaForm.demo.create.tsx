import type { MantineDemo } from "@mantinex/demo";
import type { FieldDefinition } from "../../../core/filters";
import { SchemaForm } from "../SchemaForm";

const fields: FieldDefinition[] = [
	{ name: "name", label: "Name", type: "text", required: true },
	{ name: "email", label: "Email", type: "text", required: true, placeholder: "name@company.example" },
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
			action="create"
			columns={2}
			fullWidth={["name"]}
			fields={fields}
			defaultValues={{ seats: 5, trial: false }}
			submitLabel="Create customer"
			onCancel={() => {}}
			onSubmit={() => wait(800)}
		/>
	);
}

const code = `
import { SchemaForm } from "mantine-blocks";

const fields = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "email", label: "Email", type: "text", required: true, placeholder: "name@company.example" },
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
      action="create"
      columns={2}
      fullWidth={["name"]}
      fields={fields}
      defaultValues={{ seats: 5, trial: false }}
      submitLabel="Create customer"
      onCancel={close}
      onSubmit={(values) => api.customers.create(values)}
    />
  );
}
`;

export const create: MantineDemo = { type: "code", component: Demo, code };
