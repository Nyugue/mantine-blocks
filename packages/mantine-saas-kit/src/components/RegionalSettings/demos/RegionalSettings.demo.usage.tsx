import type { MantineDemo } from "@mantinex/demo";
import { RegionalSettings } from "../RegionalSettings";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const locales = [
	{ value: "en-US", label: "English (US)" },
	{ value: "en-GB", label: "English (UK)" },
	{ value: "fr-FR", label: "Français" },
	{ value: "de-DE", label: "Deutsch" },
];

function Demo() {
	return <RegionalSettings maw={480} locales={locales} onChange={wait} />;
}

const code = `
import { RegionalSettings } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const locales = [
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "fr-FR", label: "Français" },
  { value: "de-DE", label: "Deutsch" },
];

function Demo() {
  return <RegionalSettings maw={480} locales={locales} onChange={wait} />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
