import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { TimezoneSelect } from "../TimezoneSelect";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import { useState } from "react";
import { TimezoneSelect } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ timeZone: string | null }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { timeZone: null as string | null },
    validate: { timeZone: isNotEmpty("Choose a time zone") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <TimezoneSelect label="Time zone" key={form.key("timeZone")} {...form.getInputProps("timeZone")} />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ timeZone: string | null }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { timeZone: null as string | null },
		validate: { timeZone: isNotEmpty("Choose a time zone") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<TimezoneSelect label="Time zone" key={form.key("timeZone")} {...form.getInputProps("timeZone")} />
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
