import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

function Demo() {
  return <FieldValue type="email" value={"billing@acme.example"} />;
}
`;

function Demo() {
	return <FieldValue type="email" value={"billing@acme.example"} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
