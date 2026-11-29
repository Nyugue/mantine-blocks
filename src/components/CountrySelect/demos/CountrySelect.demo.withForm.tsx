import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { CountrySelect } from "../CountrySelect";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import { useState } from "react";
import { CountrySelect } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ country: string | null }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { country: null as string | null },
    validate: { country: isNotEmpty("Choose a country") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <CountrySelect label="Country" key={form.key("country")} {...form.getInputProps("country")} />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ country: string | null }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { country: null as string | null },
		validate: { country: isNotEmpty("Choose a country") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<CountrySelect label="Country" key={form.key("country")} {...form.getInputProps("country")} />
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
