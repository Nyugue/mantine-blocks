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
import { isValidSiren, SirenInput } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ siren: string }>();

  const form = useForm({
    initialValues: { siren: "" },
    validate: { siren: (value) => (isValidSiren(value) ? null : "Enter a valid SIREN") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <SirenInput label="SIREN" {...form.getInputProps("siren")} />
        <Button variant="filled" type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ siren: string }>();
	const form = useForm({
		initialValues: { siren: "" },
		validate: { siren: (value) => (isValidSiren(value) ? null : "Enter a valid SIREN") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<SirenInput label="SIREN" {...form.getInputProps("siren")} />
				<Button variant="filled" type="submit">
					Save
				</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
