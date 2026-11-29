import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidSiret } from "../../../core/identifiers";
import { SiretInput } from "../SiretInput";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { SiretInput } from "mantine-blocks";
import { isValidSiret } from "mantine-blocks/core";

function Demo() {
  const [submitted, setSubmitted] = useState<{ siret: string }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { siret: "" },
    validate: { siret: (value) => (isValidSiret(value) ? null : "Enter a valid SIRET") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <SiretInput label="SIRET" key={form.key("siret")} {...form.getInputProps("siret")} />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ siret: string }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { siret: "" },
		validate: { siret: (value) => (isValidSiret(value) ? null : "Enter a valid SIRET") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<SiretInput label="SIRET" key={form.key("siret")} {...form.getInputProps("siret")} />
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
