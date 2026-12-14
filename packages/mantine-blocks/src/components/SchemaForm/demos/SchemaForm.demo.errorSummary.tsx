import type { MantineDemo } from "@mantinex/demo";
import type { FieldDefinition } from "../../../core/filters";
import { SchemaForm } from "../SchemaForm";

const fields: FieldDefinition[] = [
	{ name: "name", label: "Company name", type: "text", required: true },
	{ name: "siret", label: "SIRET", type: "siret", required: true },
	{ name: "iban", label: "IBAN", type: "iban" },
	{ name: "email", label: "Billing email", type: "email", required: true },
];

function Demo() {
	return (
		<SchemaForm
			mode="create"
			columns={2}
			fields={fields}
			errorSummary="top"
			submitLabel="Create company"
			onSubmit={() => {
				throw Object.assign(new Error("Some values were refused"), {
					errors: { email: "This address already gets another company's invoices" },
				});
			}}
		/>
	);
}

const code = `
import { SchemaForm } from "mantine-blocks";

const fields = [
  { name: "name", label: "Company name", type: "text", required: true },
  { name: "siret", label: "SIRET", type: "siret", required: true },
  { name: "iban", label: "IBAN", type: "iban" },
  { name: "email", label: "Billing email", type: "email", required: true },
];

function Demo() {
  return (
    <SchemaForm
      mode="create"
      columns={2}
      fields={fields}
      errorSummary="top"
      submitLabel="Create company"
      onSubmit={() => {
        throw Object.assign(new Error("Some values were refused"), {
          errors: { email: "This address already gets another company's invoices" },
        });
      }}
    />
  );
}
`;

export const errorSummary: MantineDemo = { type: "code", component: Demo, code };
