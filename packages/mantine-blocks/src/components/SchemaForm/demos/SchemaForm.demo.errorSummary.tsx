import type { MantineDemo } from "@mantinex/demo";
import type { FieldDefinition } from "../../../core/filters";
import { SchemaForm } from "../SchemaForm";

const companyFields: FieldDefinition[] = [
	{ name: "name", label: "Company name", type: "text", required: true },
	{ name: "siret", label: "SIRET", type: "siret", required: true },
	{ name: "iban", label: "IBAN", type: "iban" },
	{ name: "email", label: "Billing email", type: "email", required: true },
];

function Demo() {
	return (
		<SchemaForm
			mode="create"
			cols={2}
			sections={companyFields}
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

const companyFields = [
  { name: "name", label: "Company name", type: "text", required: true },
  { name: "siret", label: "SIRET", type: "siret", required: true },
  { name: "iban", label: "IBAN", type: "iban" },
  { name: "email", label: "Billing email", type: "email", required: true },
];

function Demo() {
  return (
    <SchemaForm
      mode="create"
      cols={2}
      sections={companyFields}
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
