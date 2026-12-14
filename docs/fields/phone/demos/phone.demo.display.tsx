import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="phone" value={"+33612345678"} />;
}
`;

function Demo() {
	return <FieldValue type="phone" value={"+33612345678"} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
