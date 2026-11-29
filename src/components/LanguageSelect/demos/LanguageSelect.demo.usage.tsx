import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { LanguageSelect } from "../LanguageSelect";

const code = `
import { useState } from "react";
import { LanguageSelect } from "mantine-blocks";

function Demo() {
  const [language, setLanguage] = useState<string | null>("fr");

  return <LanguageSelect label="Language" value={language} onChange={setLanguage} pinned={["fr", "en", "de"]} />;
}
`;

function Demo() {
	const [language, setLanguage] = useState<string | null>("fr");

	return <LanguageSelect label="Language" value={language} onChange={setLanguage} pinned={["fr", "en", "de"]} />;
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
