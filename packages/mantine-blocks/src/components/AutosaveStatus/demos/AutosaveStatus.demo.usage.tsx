import { Checkbox, Group, Stack, Textarea, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { useAutosave } from "../../../hooks/useAutosave";
import { AutosaveStatus } from "../AutosaveStatus";

const code = `
import { Checkbox, Group, Stack, Textarea, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { AutosaveStatus, useAutosave } from "mantine-blocks";

const saved = { title: "Kick-off with Acme", notes: "" };

type Note = typeof saved;

function Demo() {
  const [failing, setFailing] = useState(false);

  const autosave = useAutosave(
    (note: Note) =>
      new Promise<void>((resolve, reject) =>
        setTimeout(() => (failing ? reject(new Error("The server didn't answer.")) : resolve()), 800),
      ),
  );

  const form = useForm({ initialValues: saved, onValuesChange: autosave.save });

  return (
    <Stack>
      <Group justify="space-between">
        <Checkbox label="Make saves fail" checked={failing} onChange={(event) => setFailing(event.currentTarget.checked)} />
        <AutosaveStatus status={autosave.status} error={autosave.error} onRetry={autosave.retry} />
      </Group>

      <TextInput label="Title" {...form.getInputProps("title")} />
      <Textarea label="Notes" autosize minRows={4} {...form.getInputProps("notes")} />
      {autosave.leaveModal}
    </Stack>
  );
}
`;

const saved = { title: "Kick-off with Acme", notes: "" };

type Note = typeof saved;

function Demo() {
	const [failing, setFailing] = useState(false);

	const autosave = useAutosave(
		(_note: Note) =>
			new Promise<void>((resolve, reject) =>
				setTimeout(() => (failing ? reject(new Error("The server didn't answer.")) : resolve()), 800),
			),
	);

	const form = useForm({ initialValues: saved, onValuesChange: autosave.save });

	return (
		<Stack>
			<Group justify="space-between">
				<Checkbox
					label="Make saves fail"
					checked={failing}
					onChange={(event) => setFailing(event.currentTarget.checked)}
				/>
				<AutosaveStatus status={autosave.status} error={autosave.error} onRetry={autosave.retry} />
			</Group>

			<TextInput label="Title" {...form.getInputProps("title")} />
			<Textarea label="Notes" autosize minRows={4} {...form.getInputProps("notes")} />
			{autosave.leaveModal}
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
