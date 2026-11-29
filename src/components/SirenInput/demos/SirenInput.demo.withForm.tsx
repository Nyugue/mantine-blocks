import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidSiren } from "../../../core/identifiers";
import { SirenInput } from "../SirenInput";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { SirenInput } from "mantine-blocks";
import { isValidSiren } from "mantine-blocks/core";

function Demo() {
  const [submitted, setSubmitted] = useState<{ siren: string }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { siren: "" },
    validate: { siren: (value) => (isValidSiren(value) ? null : "Enter a valid SIREN") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <SirenInput label="SIREN" key={form.key("siren")} {...form.getInputProps("siren")} />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ siren: string }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { siren: "" },
		validate: { siren: (value) => (isValidSiren(value) ? null : "Enter a valid SIREN") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<SirenInput label="SIREN" key={form.key("siren")} {...form.getInputProps("siren")} />
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
