import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

const members = [
  { value: "u1", label: "Ada Lovelace" },
  { value: "u2", label: "Grace Hopper" },
];

function Demo() {
  return <FieldValue type="relation" value="u2" options={members} />;
}
`;

const members = [
	{ value: "u1", label: "Ada Lovelace" },
	{ value: "u2", label: "Grace Hopper" },
];

function Demo() {
	return <FieldValue type="relation" value="u2" options={members} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
