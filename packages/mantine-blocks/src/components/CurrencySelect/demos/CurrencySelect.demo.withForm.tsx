import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { CurrencySelect } from "../CurrencySelect";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import { useState } from "react";
import { CurrencySelect } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ currency: string | null }>();

  const form = useForm({
    initialValues: { currency: null as string | null },
    validate: { currency: isNotEmpty("Choose a currency") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <CurrencySelect label="Currency" {...form.getInputProps("currency")} />
        <Button variant="filled" type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ currency: string | null }>();
	const form = useForm({
		initialValues: { currency: null as string | null },
		validate: { currency: isNotEmpty("Choose a currency") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<CurrencySelect label="Currency" {...form.getInputProps("currency")} />
				<Button variant="filled" type="submit">
					Save
				</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
