import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="time" value={"14:30"} />;
}
`;

function Demo() {
	return <FieldValue type="time" value={"14:30"} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
