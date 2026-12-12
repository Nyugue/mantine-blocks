import { Select, TextInput } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { AddressInput } from "../../AddressInput/AddressInput";
import { FormSection } from "../FormSection";

const code = `
import { Select, TextInput } from "@mantine/core";
import { AddressInput, FormSection } from "mantine-blocks";

function Demo() {
  return (
    <>
      <FormSection title="Company" description="Shown on your invoices">
        <TextInput label="Name" defaultValue="Acme" />
        <AddressInput />
      </FormSection>

      <FormSection title="Payments" description="Applies to new invoices">
        <Select label="Payment due" data={["On receipt", "15 days", "30 days"]} defaultValue="30 days" />
      </FormSection>
    </>
  );
}
`;

function Demo() {
	return (
		<>
			<FormSection title="Company" description="Shown on your invoices">
				<TextInput label="Name" defaultValue="Acme" />
				<AddressInput />
			</FormSection>

			<FormSection title="Payments" description="Applies to new invoices">
				<Select label="Payment due" data={["On receipt", "15 days", "30 days"]} defaultValue="30 days" />
			</FormSection>
		</>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
