import type { MantineDemo } from "@mantinex/demo";
import { MoneyText } from "../MoneyText";

const code = `
import { MoneyText } from "mantine-blocks";

function Demo() {
  return <MoneyText value={123456} currency="EUR" />;
}
`;

function Demo() {
	return <MoneyText value={123456} currency="EUR" />;
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
