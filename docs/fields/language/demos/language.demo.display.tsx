import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="language" value="fr" />;
}
`;

function Demo() {
	return <FieldValue type="language" value="fr" />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
