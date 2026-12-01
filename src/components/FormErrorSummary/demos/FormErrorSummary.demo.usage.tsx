import { Button, Checkbox, Group, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidIban, isValidSiret } from "../../../core/identifiers";
import { FormSection } from "../../FormSection/FormSection";
import { IbanInput } from "../../IbanInput/IbanInput";
import { SiretInput } from "../../SiretInput/SiretInput";
import { FormErrorSummary } from "../FormErrorSummary";

const code = `
import { Button, Checkbox, Group, Stack, Text, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { FormErrorSummary, FormSection, IbanInput, SiretInput } from "mantine-blocks";
import { isValidIban, isValidSiret } from "mantine-blocks/core";

const empty = { name: "", siret: "", email: "", iban: "" };

type Customer = typeof empty;

function Demo() {
  const [taken, setTaken] = useState(false);
  const [created, setCreated] = useState<string | null>(null);

  const form = useForm({
    initialValues: empty,
    validate: {
      name: (value) => (value.trim() ? null : "Enter the company name"),
      siret: (value) => (isValidSiret(value) ? null : "Enter a SIRET of 14 digits"),
      email: (value) => (/^\\S+@\\S+\\.\\S+$/.test(value) ? null : "Enter a billing email, such as billing@acme.com"),
      iban: (value) => (isValidIban(value) ? null : "Enter a valid IBAN"),
    },
  });

  const create = (customer: Customer) =>
    new Promise<Record<string, string> | null>((resolve) =>
      setTimeout(() => resolve(taken ? { siret: "Another customer already has this SIRET" } : null), 600),
    );

  const submit = form.onSubmit(async (values) => {
    setCreated(null);
    const errors = await create(values);
    if (errors) return form.setErrors(errors);
    setCreated(values.name);
    form.reset();
  });

  return (
    <Stack>
      <Checkbox
        label="The server says the SIRET is taken"
        checked={taken}
        onChange={(event) => setTaken(event.currentTarget.checked)}
      />

      <form onSubmit={submit} noValidate>
        <Stack>
          <FormErrorSummary errors={form.errors} />

          <FormSection title="Company">
            <TextInput label="Name" {...form.getInputProps("name")} />
            <SiretInput label="SIRET" {...form.getInputProps("siret")} />
          </FormSection>

          <FormSection title="Billing" description="Where invoices go and how they're paid">
            <TextInput label="Billing email" type="email" {...form.getInputProps("email")} />
            <IbanInput label="IBAN" {...form.getInputProps("iban")} />
          </FormSection>

          <Group justify="flex-end">
            {created && (
              <Text size="sm" c="success" role="status">
                Created {created}
              </Text>
            )}
            <Button type="submit" loading={form.submitting}>
              Create customer
            </Button>
          </Group>
        </Stack>
      </form>
    </Stack>
  );
}
`;

const empty = { name: "", siret: "", email: "", iban: "" };

type Customer = typeof empty;

function Demo() {
	const [taken, setTaken] = useState(false);
	const [created, setCreated] = useState<string | null>(null);

	const form = useForm({
		initialValues: empty,
		validate: {
			name: (value) => (value.trim() ? null : "Enter the company name"),
			siret: (value) => (isValidSiret(value) ? null : "Enter a SIRET of 14 digits"),
			email: (value) => (/^\S+@\S+\.\S+$/.test(value) ? null : "Enter a billing email, such as billing@acme.com"),
			iban: (value) => (isValidIban(value) ? null : "Enter a valid IBAN"),
		},
	});

	const create = (_customer: Customer) =>
		new Promise<Record<string, string> | null>((resolve) =>
			setTimeout(() => resolve(taken ? { siret: "Another customer already has this SIRET" } : null), 600),
		);

	const submit = form.onSubmit(async (values) => {
		setCreated(null);
		const errors = await create(values);
		if (errors) return form.setErrors(errors);
		setCreated(values.name);
		form.reset();
	});

	return (
		<Stack>
			<Checkbox
				label="The server says the SIRET is taken"
				checked={taken}
				onChange={(event) => setTaken(event.currentTarget.checked)}
			/>

			<form onSubmit={submit} noValidate>
				<Stack>
					<FormErrorSummary errors={form.errors} />

					<FormSection title="Company">
						<TextInput label="Name" {...form.getInputProps("name")} />
						<SiretInput label="SIRET" {...form.getInputProps("siret")} />
					</FormSection>

					<FormSection title="Billing" description="Where invoices go and how they're paid">
						<TextInput label="Billing email" type="email" {...form.getInputProps("email")} />
						<IbanInput label="IBAN" {...form.getInputProps("iban")} />
					</FormSection>

					<Group justify="flex-end">
						{created && (
							<Text size="sm" c="success" role="status">
								Created {created}
							</Text>
						)}
						<Button type="submit" loading={form.submitting}>
							Create customer
						</Button>
					</Group>
				</Stack>
			</form>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
