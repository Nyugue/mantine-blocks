import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus } from "@tabler/icons-react";
import { SchemaForm } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";
import { auth, backend } from "./backend";
import type { IssueStatus } from "./data";

const titleField: FieldDefinition = { name: "title", label: "Title", type: "text", required: true };

const defaults = { status: "todo", priority: "3" };

export function NewIssue({ fields, onCreated }: { fields: FieldDefinition[]; onCreated: (id: number) => void }) {
	const [opened, { open, close }] = useDisclosure(false);

	return (
		<>
			<Button size="xs" leftSection={<IconPlus size="1em" aria-hidden />} onClick={open}>
				New issue
			</Button>

			<Modal opened={opened} onClose={close} title="New issue" size="lg">
				<SchemaForm
					action="create"
					fields={[titleField, ...fields]}
					columns={2}
					defaultValues={defaults}
					submitLabel="Create issue"
					onCancel={close}
					onSubmit={async ({ title, status, priority, assigneeId, estimate }) => {
						const at = new Date().toISOString();
						const issue = await backend.issues.create({
							title,
							status: status as IssueStatus,
							priority: Number(priority),
							assigneeId: assigneeId ?? null,
							estimate: estimate === "" ? null : (estimate ?? null),
							labels: [],
							createdAt: at,
							updatedAt: at,
						});

						await backend.events.create({
							issueId: issue.id,
							at,
							actorId: auth.userId() ?? undefined,
							kind: "created",
						});
						close();
						onCreated(issue.id);
					}}
				/>
			</Modal>
		</>
	);
}
