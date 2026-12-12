import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { LanguageSelect } from "../LanguageSelect";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { LanguageSelect } from "mantine-blocks";

function Demo() {
  const [language, setLanguage] = useState<string | null>("fr");

  return (
    <Stack>
      <LanguageSelect label="Language" value={language} onChange={setLanguage} pinned={["fr", "en", "de"]} />
      <Code>{JSON.stringify(language)}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [language, setLanguage] = useState<string | null>("fr");

	return (
		<Stack>
			<LanguageSelect label="Language" value={language} onChange={setLanguage} pinned={["fr", "en", "de"]} />
			<Code>{JSON.stringify(language)}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
