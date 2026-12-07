import { Button, Group, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconArchive, IconSend } from "@tabler/icons-react";
import { CommandPalette, ShortcutsDialog, useActions } from "mantine-blocks";
import { useState } from "react";

const code = `
import { Button, Group, Text } from "@mantine/core";
import { IconArchive, IconSend } from "@tabler/icons-react";
import { CommandPalette, ShortcutsDialog, useActions } from "mantine-blocks";
import { useState } from "react";

function Demo() {
  const [archived, setArchived] = useState(0);

  useActions([
    {
      id: "archive-paid-invoices",
      label: "Archive paid invoices",
      group: "Invoices",
      icon: <IconArchive size="1.2em" />,
      shortcut: "shift+A",
      run: () => setArchived((count) => count + 1),
    },
    {
      id: "send-reminders",
      label: "Send payment reminders",
      group: "Invoices",
      icon: <IconSend size="1.2em" />,
      keywords: ["overdue", "dunning"],
      disabledReason: "No invoice is overdue",
      run: () => {},
    },
  ]);

  return (
    <Group justify="space-between">
      <Group gap="xs">
        <CommandPalette shortcut={null}>
          <Button variant="default">Commands</Button>
        </CommandPalette>
        <ShortcutsDialog shortcut={null}>
          <Button variant="default">Shortcuts</Button>
        </ShortcutsDialog>
      </Group>
      <Text size="sm" c="dimmed">
        Archived {archived} times
      </Text>
    </Group>
  );
}
`;

function Demo() {
	const [archived, setArchived] = useState(0);

	useActions([
		{
			id: "archive-paid-invoices",
			label: "Archive paid invoices",
			group: "Invoices",
			icon: <IconArchive size="1.2em" />,
			shortcut: "shift+A",
			run: () => setArchived((count) => count + 1),
		},
		{
			id: "send-reminders",
			label: "Send payment reminders",
			group: "Invoices",
			icon: <IconSend size="1.2em" />,
			keywords: ["overdue", "dunning"],
			disabledReason: "No invoice is overdue",
			run: () => {},
		},
	]);

	return (
		<Group justify="space-between">
			<Group gap="xs">
				<CommandPalette shortcut={null}>
					<Button variant="default">Commands</Button>
				</CommandPalette>
				<ShortcutsDialog shortcut={null}>
					<Button variant="default">Shortcuts</Button>
				</ShortcutsDialog>
			</Group>
			<Text size="sm" c="dimmed">
				Archived {archived} times
			</Text>
		</Group>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
