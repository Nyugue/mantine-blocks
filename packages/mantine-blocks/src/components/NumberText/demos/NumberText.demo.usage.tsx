import type { MantineDemo } from "@mantinex/demo";
import { NumberText } from "../NumberText";

const code = `
import { NumberText } from "mantine-blocks";

function Demo() {
  return <NumberText value={1234567} />;
}
`;

function Demo() {
	return <NumberText value={1234567} />;
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
