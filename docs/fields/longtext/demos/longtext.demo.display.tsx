import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="longtext" value={"Call before delivering.\\nThe gate code is 4821."} />;
}
`;

function Demo() {
	return <FieldValue type="longtext" value={"Call before delivering.\nThe gate code is 4821."} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
