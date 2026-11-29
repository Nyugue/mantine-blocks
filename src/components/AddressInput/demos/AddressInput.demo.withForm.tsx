import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { AddressInput, type AddressValue } from "../AddressInput";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { AddressInput, type AddressValue } from "mantine-blocks";

function Demo() {
  const [submitted, setSubmitted] = useState<{ address: AddressValue }>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { address: { line1: "", line2: "", postalCode: "", city: "", country: "FR" } },
    validate: {
      address: (value) =>
        value.line1 && value.postalCode && value.city ? null : "Enter the street, postal code and city",
    },
  });

  return (
    <form onSubmit={form.onSubmit(setSubmitted)}>
      <Stack>
        <AddressInput label="Billing address" key={form.key("address")} {...form.getInputProps("address")} />
        <Button type="submit">Save</Button>
        {submitted && <Code block>{JSON.stringify(submitted, null, 2)}</Code>}
      </Stack>
    </form>
  );
}
`;

function Demo() {
	const [submitted, setSubmitted] = useState<{ address: AddressValue }>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { address: { line1: "", line2: "", postalCode: "", city: "", country: "FR" } },
		validate: {
			address: (value) =>
				value.line1 && value.postalCode && value.city ? null : "Enter the street, postal code and city",
		},
	});

	return (
		<form onSubmit={form.onSubmit(setSubmitted)}>
			<Stack>
				<AddressInput label="Billing address" key={form.key("address")} {...form.getInputProps("address")} />
				<Button type="submit">Save</Button>
				{submitted && <Code block>{JSON.stringify(submitted, null, 2)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 420 };
