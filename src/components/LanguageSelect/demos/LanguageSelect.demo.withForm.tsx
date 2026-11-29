import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { LanguageSelect } from "../LanguageSelect";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import { useState } from "react";
import { LanguageSelect } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ language: string | null }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { language: null as string | null },
    validate: { language: isNotEmpty("Choose a language") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <LanguageSelect label="Language" key={form.key("language")} {...form.getInputProps("language")} />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ language: string | null }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { language: null as string | null },
		validate: { language: isNotEmpty("Choose a language") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<LanguageSelect label="Language" key={form.key("language")} {...form.getInputProps("language")} />
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
