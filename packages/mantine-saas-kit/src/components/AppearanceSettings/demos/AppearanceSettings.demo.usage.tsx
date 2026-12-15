import type { MantineDemo } from "@mantinex/demo";
import { AppearanceSettings } from "../AppearanceSettings";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
	return <AppearanceSettings maw={480} onChange={wait} />;
}

const code = `
import { AppearanceSettings } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

function Demo() {
  return <AppearanceSettings maw={480} onChange={wait} />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
