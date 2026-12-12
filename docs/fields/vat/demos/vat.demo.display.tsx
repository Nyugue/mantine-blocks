import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="vat" value="FR11123456782" />;
}
`;

function Demo() {
	return <FieldValue type="vat" value="FR11123456782" />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
