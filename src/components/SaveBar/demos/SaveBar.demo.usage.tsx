import { Checkbox, Stack, Switch, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { isValidSiret } from "../../../core/identifiers";
import { FormSection } from "../../FormSection/FormSection";
import { SettingRow } from "../../SettingRow/SettingRow";
import { SiretInput } from "../../SiretInput/SiretInput";
import { SaveBar } from "../SaveBar";

const code = `
import { Checkbox, Stack, Switch, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { FormSection, SaveBar, SettingRow, SiretInput } from "mantine-blocks";
import { isValidSiret } from "mantine-blocks/core";

const saved = { name: "Acme", siret: "12345678200010", weeklySummary: true, mentions: false };

type Settings = typeof saved;

function Demo() {
  const [failing, setFailing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm({
    initialValues: saved,
    validate: {
      name: (value) => (value.trim() ? null : "Enter a name"),
      siret: (value) => (isValidSiret(value) ? null : "Enter a valid SIRET"),
    },
  });

  const save = (values: Settings) =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => (failing ? reject(new Error("The server didn't answer. Try again.")) : resolve()), 800),
    );

  const submit = form.onSubmit(async (values) => {
    setError(null);
    try {
      await save(values);
      form.resetDirty(values);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Couldn't save");
    }
  });

  return (
    <Stack>
      <Checkbox label="Make saves fail" checked={failing} onChange={(event) => setFailing(event.currentTarget.checked)} />

      <form onSubmit={submit}>
        <FormSection title="Company" description="Shown on your invoices">
          <TextInput label="Name" {...form.getInputProps("name")} />
          <SiretInput label="SIRET" {...form.getInputProps("siret")} />
        </FormSection>

        <FormSection title="Notifications" description="Sent to every member">
          <SettingRow title="Weekly summary" description="Every Monday at 9:00">
            <Switch {...form.getInputProps("weeklySummary", { type: "checkbox" })} />
          </SettingRow>
          <SettingRow title="Mentions" description="When someone mentions you in a comment">
            <Switch {...form.getInputProps("mentions", { type: "checkbox" })} />
          </SettingRow>
        </FormSection>

        <SaveBar
          dirty={form.useDirty()}
          saving={form.submitting}
          error={error}
          onDiscard={() => {
            setError(null);
            form.reset();
          }}
        />
      </form>
    </Stack>
  );
}
`;

const saved = { name: "Acme", siret: "12345678200010", weeklySummary: true, mentions: false };

type Settings = typeof saved;

function Demo() {
	const [failing, setFailing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const form = useForm({
		initialValues: saved,
		validate: {
			name: (value) => (value.trim() ? null : "Enter a name"),
			siret: (value) => (isValidSiret(value) ? null : "Enter a valid SIRET"),
		},
	});

	const save = (_values: Settings) =>
		new Promise<void>((resolve, reject) =>
			setTimeout(() => (failing ? reject(new Error("The server didn't answer. Try again.")) : resolve()), 800),
		);

	const submit = form.onSubmit(async (values) => {
		setError(null);
		try {
			await save(values);
			form.resetDirty(values);
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : "Couldn't save");
		}
	});

	return (
		<Stack>
			<Checkbox
				label="Make saves fail"
				checked={failing}
				onChange={(event) => setFailing(event.currentTarget.checked)}
			/>

			<form onSubmit={submit}>
				<FormSection title="Company" description="Shown on your invoices">
					<TextInput label="Name" {...form.getInputProps("name")} />
					<SiretInput label="SIRET" {...form.getInputProps("siret")} />
				</FormSection>

				<FormSection title="Notifications" description="Sent to every member">
					<SettingRow title="Weekly summary" description="Every Monday at 9:00">
						<Switch {...form.getInputProps("weeklySummary", { type: "checkbox" })} />
					</SettingRow>
					<SettingRow title="Mentions" description="When someone mentions you in a comment">
						<Switch {...form.getInputProps("mentions", { type: "checkbox" })} />
					</SettingRow>
				</FormSection>

				<SaveBar
					dirty={form.useDirty()}
					saving={form.submitting}
					error={error}
					onDiscard={() => {
						setError(null);
						form.reset();
					}}
				/>
			</form>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
