import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidIban } from "../../../core/identifiers";
import { IbanInput } from "../IbanInput";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { IbanInput, isValidIban } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ iban: string }>();

  const form = useForm({
    initialValues: { iban: "" },
    validate: { iban: (value) => (isValidIban(value) ? null : "Enter a valid IBAN") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <IbanInput label="IBAN" {...form.getInputProps("iban")} />
        <Button variant="filled" type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ iban: string }>();
	const form = useForm({
		initialValues: { iban: "" },
		validate: { iban: (value) => (isValidIban(value) ? null : "Enter a valid IBAN") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<IbanInput label="IBAN" {...form.getInputProps("iban")} />
				<Button variant="filled" type="submit">
					Save
				</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
