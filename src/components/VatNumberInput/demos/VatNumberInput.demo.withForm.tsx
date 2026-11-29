import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidVatNumber } from "../../../core/identifiers";
import { VatNumberInput } from "../VatNumberInput";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { VatNumberInput } from "mantine-blocks";
import { isValidVatNumber } from "mantine-blocks/core";

function Demo() {
  const [submitted, setSubmitted] = useState<{ vatNumber: string }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { vatNumber: "" },
    validate: { vatNumber: (value) => (isValidVatNumber(value) ? null : "Enter a valid VAT number") },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <VatNumberInput label="VAT number" key={form.key("vatNumber")} {...form.getInputProps("vatNumber")} />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ vatNumber: string }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { vatNumber: "" },
		validate: { vatNumber: (value) => (isValidVatNumber(value) ? null : "Enter a valid VAT number") },
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<VatNumberInput label="VAT number" key={form.key("vatNumber")} {...form.getInputProps("vatNumber")} />
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
