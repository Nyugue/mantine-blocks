import { Button, Group, Stack, TextInput } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useUnsavedChangesGuard } from "mantine-blocks";
import { useState } from "react";

const code = `
import { Button, Group, Stack, TextInput } from "@mantine/core";
import { useState } from "react";
import { useUnsavedChangesGuard } from "mantine-blocks";

function Demo() {
  const [saved, setSaved] = useState("Acme");
  const [name, setName] = useState(saved);
  const { confirmLeave } = useUnsavedChangesGuard(name !== saved);

  return (
    <Stack>
      <TextInput
        label="Workspace name"
        description="Change it, then cancel or reload the page"
        value={name}
        onChange={(event) => setName(event.currentTarget.value)}
      />
      <Group justify="flex-end">
        <Button variant="default" onClick={() => confirmLeave() && setName(saved)}>
          Cancel
        </Button>
        <Button onClick={() => setSaved(name)}>Save</Button>
      </Group>
    </Stack>
  );
}
`;

function Demo() {
	const [saved, setSaved] = useState("Acme");
	const [name, setName] = useState(saved);

	const { confirmLeave } = useUnsavedChangesGuard(name !== saved);

	return (
		<Stack>
			<TextInput
				label="Workspace name"
				description="Change it, then cancel or reload the page"
				value={name}
				onChange={(event) => setName(event.currentTarget.value)}
			/>
			<Group justify="flex-end">
				<Button variant="default" onClick={() => confirmLeave() && setName(saved)}>
					Cancel
				</Button>
				<Button onClick={() => setSaved(name)}>Save</Button>
			</Group>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 400, centered: true };
