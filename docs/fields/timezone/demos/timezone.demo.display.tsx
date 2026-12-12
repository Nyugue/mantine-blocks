import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="timezone" value="Europe/Paris" />;
}
`;

function Demo() {
	return <FieldValue type="timezone" value="Europe/Paris" />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
