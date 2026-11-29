import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { MoneyInput } from "../MoneyInput";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { MoneyInput } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ amount: number | null }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { amount: null as number | null },
    validate: { amount: (value) => (value ? null : "Enter an amount") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <MoneyInput label="Refund" key={form.key("amount")} {...form.getInputProps("amount")} />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ amount: number | null }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { amount: null as number | null },
		validate: { amount: (value) => (value ? null : "Enter an amount") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<MoneyInput label="Refund" key={form.key("amount")} {...form.getInputProps("amount")} />
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
