import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="json" value={{ plan: "team", seats: 12 }} />;
}
`;

function Demo() {
	return <FieldValue type="json" value={{ plan: "team", seats: 12 }} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
