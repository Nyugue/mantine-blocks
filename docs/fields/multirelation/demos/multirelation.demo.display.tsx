import type { MantineDemo } from "@mantinex/demo";
import { FieldValue } from "mantine-blocks";

const code = `
import { FieldValue } from "mantine-blocks";

const members = [
  { value: "usr_1", label: "Ada Moreau" },
  { value: "usr_2", label: "Bruno Silva" },
  { value: "usr_3", label: "Chen Wei" },
];

function Demo() {
  return <FieldValue type="multirelation" value={["usr_1", "usr_3"]} options={members} />;
}
`;

const members = [
	{ value: "usr_1", label: "Ada Moreau" },
	{ value: "usr_2", label: "Bruno Silva" },
	{ value: "usr_3", label: "Chen Wei" },
];

function Demo() {
	return <FieldValue type="multirelation" value={["usr_1", "usr_3"]} options={members} />;
}

export const display: MantineDemo = { type: "code", component: Demo, code, centered: true };
