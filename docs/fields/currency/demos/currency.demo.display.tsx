import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="currency" value="EUR" />;
}
`;

function Demo() {
	return <FieldValue type="currency" value="EUR" />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
