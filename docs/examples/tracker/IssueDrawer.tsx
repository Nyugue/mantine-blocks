import { DataList } from "@mantine/core";
import { useOne, useUpdate } from "@refinedev/core";
import { InlineEdit, RecordDrawer, StatusMenu, type StatusMenuOption } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";
import { useEffect } from "react";
import { type Issue, type IssueStatus, statuses } from "./data";
import { useRecentIssues } from "./recentIssues";

const titleField: FieldDefinition = { name: "title", label: "Title", type: "text" };

const statusOptions = (Object.entries(statuses) as [IssueStatus, string][]).map(
	([value, label]): StatusMenuOption<IssueStatus> => ({
		value,
		label,
		consequence: value === "canceled" ? "It leaves the open issues." : undefined,
	}),
);

export interface IssueFields {
	priority: FieldDefinition;
	assigneeId: FieldDefinition;
	estimate: FieldDefinition;
}

export function IssueDrawer({
	issueId,
	page,
	fields,
	onOpen,
	onClose,
}: {
	issueId: number | null;
	page: Issue[];
	fields: IssueFields;
	onOpen: (id: number) => void;
	onClose: () => void;
}) {
	const { result: issue } = useOne<Issue>({
		resource: "issues",
		id: issueId ?? 0,
		queryOptions: { enabled: issueId !== null },
	});
	const { mutateAsync: update } = useUpdate<Issue>();
	const [, remember] = useRecentIssues();

	useEffect(() => {
		if (issue) remember(issue);
	}, [issue, remember]);

	const index = page.findIndex((candidate) => candidate.id === issueId);

	const save = async (values: Partial<Issue>) => {
		await update({ resource: "issues", id: issueId ?? 0, values: { ...values, updatedAt: new Date().toISOString() } });
	};

	const open = (candidate: Issue | undefined) => candidate && onOpen(candidate.id);

	return (
		<RecordDrawer
			opened={issueId !== null}
			onClose={onClose}
			title={issue?.title}
			status={
				issue && (
					<StatusMenu
						namespace="issue"
						value={issue.status}
						options={statusOptions}
						onChange={(status) => save({ status })}
					/>
				)
			}
			position={index >= 0 ? { index, total: page.length } : undefined}
			onPrevious={() => open(page[index - 1])}
			onNext={() => open(page[index + 1])}
		>
			{issue && (
				<DataList>
					<DataList.Item>
						<DataList.ItemLabel>{titleField.label}</DataList.ItemLabel>
						<DataList.ItemValue>
							<InlineEdit field={titleField} value={issue.title} onSave={(title) => save({ title })} />
						</DataList.ItemValue>
					</DataList.Item>
					<DataList.Item>
						<DataList.ItemLabel>{fields.priority.label}</DataList.ItemLabel>
						<DataList.ItemValue>
							<InlineEdit
								field={fields.priority}
								value={String(issue.priority)}
								onSave={(priority) => save({ priority: Number(priority) })}
							/>
						</DataList.ItemValue>
					</DataList.Item>
					<DataList.Item>
						<DataList.ItemLabel>{fields.assigneeId.label}</DataList.ItemLabel>
						<DataList.ItemValue>
							<InlineEdit
								field={fields.assigneeId}
								value={issue.assigneeId}
								onSave={(assigneeId) => save({ assigneeId })}
							/>
						</DataList.ItemValue>
					</DataList.Item>
					<DataList.Item>
						<DataList.ItemLabel>{fields.estimate.label}</DataList.ItemLabel>
						<DataList.ItemValue>
							<InlineEdit field={fields.estimate} value={issue.estimate} onSave={(estimate) => save({ estimate })} />
						</DataList.ItemValue>
					</DataList.Item>
				</DataList>
			)}
		</RecordDrawer>
	);
}
