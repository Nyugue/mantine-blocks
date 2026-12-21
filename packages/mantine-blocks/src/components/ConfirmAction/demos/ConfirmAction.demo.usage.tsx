import { Button, Group } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { ConfirmAction } from "../ConfirmAction";

const code = `
import { Button, Group } from "@mantine/core";
import { ConfirmAction } from "mantine-blocks";

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

function Demo() {
  return (
    <Group>
      <ConfirmAction label="Archive customers (3)" reason="required" onConfirm={wait}>
        <Button>Archive</Button>
      </ConfirmAction>

      <ConfirmAction
        label="Delete Acme Logistics"
        confirmLabel="Delete"
        consequence="This deletes its 14 invoices. It can't be undone."
        phrase="acme-logistics"
        tone="danger"
        onConfirm={wait}
      >
        <Button variant="filled" color="danger">Delete</Button>
      </ConfirmAction>

      <ConfirmAction
        label="Add task"
        fields={[{ name: "title", label: "Title", type: "text", required: true }]}
        withCreateMore
        onConfirm={wait}
      >
        <Button variant="filled">Add task</Button>
      </ConfirmAction>
    </Group>
  );
}
`;

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

function Demo() {
	return (
		<Group>
			<ConfirmAction label="Archive customers (3)" reason="required" onConfirm={wait}>
				<Button>Archive</Button>
			</ConfirmAction>

			<ConfirmAction
				label="Delete Acme Logistics"
				confirmLabel="Delete"
				consequence="This deletes its 14 invoices. It can't be undone."
				phrase="acme-logistics"
				tone="danger"
				onConfirm={wait}
			>
				<Button variant="filled" color="danger">
					Delete
				</Button>
			</ConfirmAction>

			<ConfirmAction
				label="Add task"
				fields={[{ name: "title", label: "Title", type: "text", required: true }]}
				withCreateMore
				onConfirm={wait}
			>
				<Button variant="filled">Add task</Button>
			</ConfirmAction>
		</Group>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
