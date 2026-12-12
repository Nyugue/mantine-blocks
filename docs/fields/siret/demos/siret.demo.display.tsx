import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="siret" value="12345678200010" />;
}
`;

function Demo() {
	return <FieldValue type="siret" value="12345678200010" />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
