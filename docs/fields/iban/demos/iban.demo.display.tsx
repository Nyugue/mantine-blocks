import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="iban" value="FR7630006000011234567890189" />;
}
`;

function Demo() {
	return <FieldValue type="iban" value="FR7630006000011234567890189" />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
