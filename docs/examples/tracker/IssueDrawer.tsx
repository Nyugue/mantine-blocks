import { DataList, Stack, Title } from "@mantine/core";
import { IconCircleDot, IconPencil, IconPlus } from "@tabler/icons-react";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
	type ActivityItem,
	ActivityTimeline,
	CommentsThread,
	InlineEdit,
	RecordDrawer,
	resourceKey,
	StatusMenu,
	type StatusMenuOption,
	type ThreadComment,
	useBlocksSettings,
	useResourceList,
	useResourceRecord,
} from "mantine-blocks";
import { emptyValue, type FieldDefinition } from "mantine-blocks/core";
import { useEffect } from "react";
import { backend } from "./backend";
import { type Comment, type Issue, type IssueEvent, type IssueStatus, priorities, statuses, type User } from "./data";
import { useRecentIssues } from "./recentIssues";
import { useMe } from "./resources";
import { saveIssue } from "./saveIssue";

const titleField: FieldDefinition = { name: "title", label: "Title", type: "text", filterable: true };

const statusOptions = (Object.entries(statuses) as [IssueStatus, string][]).map(
	([value, label]): StatusMenuOption<IssueStatus> => ({
		value,
		label,
		consequence: value === "canceled" ? "It leaves the open issues." : undefined,
	}),
);

const fieldLabels: Record<string, string> = {
	title: "Title",
	status: "Status",
	priority: "Priority",
	assigneeId: "Assignee",
	estimate: "Estimate",
};

export interface IssueFields {
	priority: FieldDefinition;
	assigneeId: FieldDefinition;
	estimate: FieldDefinition;
}

export function IssueDrawer({
	issueId,
	page,
	fields,
	users,
	onOpen,
	onClose,
}: {
	issueId: number | null;
	page: Issue[];
	fields: IssueFields;
	users: User[];
	onOpen: (id: number) => void;
	onClose: () => void;
}) {
	const { record: issue } = useResourceRecord<Issue>({ resource: "issues", id: issueId ?? undefined });
	const { statuses: tones } = useBlocksSettings();
	const issueTones = tones.issue;
	const toneOf = (status: string) => (typeof issueTones === "function" ? issueTones(status) : issueTones?.[status]);

	const me = useMe();
	const ofIssue = { field: "issueId", operator: "is" as const, value: issueId ?? 0 };

	const events = useInfiniteQuery({
		queryKey: [...resourceKey("events"), "pages", issueId],
		queryFn: ({ pageParam }) =>
			backend.events.list({ where: ofIssue, sort: { field: "at", direction: "desc" }, page: pageParam, pageSize: 5 }),
		initialPageParam: 1,
		getNextPageParam: ({ total }, pages) => (pages.length * 5 < total ? pages.length + 1 : undefined),
		enabled: issueId !== null,
	});

	const { records: comments } = useResourceList<Comment>({
		resource: "comments",
		where: ofIssue,
		sort: { field: "createdAt", direction: "asc" },
		enabled: issueId !== null,
	});

	const [, remember] = useRecentIssues();

	useEffect(() => {
		if (issue) remember(issue);
	}, [issue, remember]);

	const index = page.findIndex((candidate) => candidate.id === issueId);

	const show = (field: string, value: unknown) =>
		value === null || value === undefined
			? emptyValue
			: field === "status"
				? statuses[value as IssueStatus]
				: field === "priority"
					? priorities.find((priority) => priority.value === value)?.label
					: field === "assigneeId"
						? users.find((user) => user.id === value)?.name
						: String(value);

	const describe = (event: IssueEvent): Omit<ActivityItem, "id" | "at" | "actor"> => {
		const change = event.changes?.[0];

		if (event.kind === "created" || !change) return { icon: <IconPlus size="1em" />, title: "created the issue" };

		const { field, before, after } = change;
		const label = fieldLabels[field] ?? field;

		if (field === "status")
			return {
				icon: <IconCircleDot size="1em" />,
				tone: toneOf(String(after)),
				title: `moved it from ${show(field, before)} to ${show(field, after)}`,
			};

		if (field === "title")
			return {
				icon: <IconPencil size="1em" />,
				title: "changed the title",
				changes: [{ field, label, before, after }],
			};

		return {
			icon: <IconPencil size="1em" />,
			title: `changed the ${label.toLowerCase()} from ${show(field, before)} to ${show(field, after)}`,
		};
	};

	const activity = (events.data?.pages ?? [])
		.flatMap((page) => page.records)
		.map(
			(event): ActivityItem => ({
				id: event.id,
				at: event.at,
				actor: { type: "user", name: users.find((user) => user.id === event.actorId)?.name ?? event.actorId },
				...describe(event),
			}),
		);

	const save = async (values: Partial<Issue>) => {
		if (issue) await saveIssue(issue, values);
	};

	const userOf = (id: string) => users.find((user) => user.id === id) ?? { id, name: id };

	const thread = comments.map(
		(comment): ThreadComment => ({
			id: comment.id,
			author: userOf(comment.authorId),
			body: comment.body,
			createdAt: comment.createdAt,
			editedAt: comment.editedAt,
		}),
	);

	const open = (candidate: Issue | undefined) => candidate && onOpen(candidate.id);

	return (
		<RecordDrawer
			opened={issueId !== null}
			onClose={onClose}
			title={issue?.title}
			position={index >= 0 ? { index, total: page.length } : undefined}
			onPrevious={() => open(page[index - 1])}
			onNext={() => open(page[index + 1])}
		>
			{issue && (
				<Stack gap="xl">
					<DataList>
						<DataList.Item>
							<DataList.ItemLabel>{fieldLabels.status}</DataList.ItemLabel>
							<DataList.ItemValue>
								<StatusMenu
									namespace="issue"
									value={issue.status}
									options={statusOptions}
									onChange={(status) => save({ status })}
								/>
							</DataList.ItemValue>
						</DataList.Item>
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

					<Stack gap="sm">
						<Title order={3} size="h5">
							Comments
						</Title>
						<CommentsThread
							comments={thread}
							currentUser={me}
							mentionSearch={(query) =>
								users.filter((user) => !user.removedAt && user.name.toLowerCase().includes(query.toLowerCase()))
							}
							onSubmit={async ({ body }) => {
								await backend.comments.create({
									issueId: issue.id,
									authorId: me?.id,
									body,
									createdAt: new Date().toISOString(),
								});
							}}
							onEdit={async (id, { body }) => {
								await backend.comments.update(id, { body, editedAt: new Date().toISOString() });
							}}
							onDelete={async (id) => {
								await backend.comments.remove(id);
							}}
						/>
					</Stack>

					<Stack gap="sm">
						<Title order={3} size="h5">
							Activity
						</Title>
						<ActivityTimeline items={activity} hasMore={events.hasNextPage} onLoadMore={() => events.fetchNextPage()} />
					</Stack>
				</Stack>
			)}
		</RecordDrawer>
	);
}
