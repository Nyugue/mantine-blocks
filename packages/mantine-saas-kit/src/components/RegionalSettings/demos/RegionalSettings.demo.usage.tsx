import type { MantineDemo } from "@mantinex/demo";
import { RegionalSettings } from "../RegionalSettings";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const locales = ["en-US", "en-GB", "fr-FR", "de-DE"];

function Demo() {
	return <RegionalSettings maw={480} locales={locales} onChange={wait} />;
}

const code = `
import { RegionalSettings } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const locales = ["en-US", "en-GB", "fr-FR", "de-DE"];

function Demo() {
  return <RegionalSettings maw={480} locales={locales} onChange={wait} />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
