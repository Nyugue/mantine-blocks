import { DataList, Stack, Title } from "@mantine/core";
import { useCreate, useDelete, useInfiniteList, useList, useOne, useUpdate } from "@refinedev/core";
import { IconCircleDot, IconPencil, IconPlus } from "@tabler/icons-react";
import {
	type ActivityItem,
	ActivityTimeline,
	CommentsThread,
	InlineEdit,
	RecordDrawer,
	StatusMenu,
	type StatusMenuOption,
	type ThreadComment,
	useBlocksSettings,
} from "mantine-blocks";
import { emptyValue, type FieldDefinition } from "mantine-blocks/core";
import { useEffect } from "react";
import { type Comment, type Issue, type IssueEvent, type IssueStatus, priorities, statuses, type User } from "./data";
import { useRecentIssues } from "./recentIssues";

const currentUserId = "usr_1";

const titleField: FieldDefinition = { name: "title", label: "Title", type: "text" };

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
	const { result: issue } = useOne<Issue>({
		resource: "issues",
		id: issueId ?? 0,
		queryOptions: { enabled: issueId !== null },
	});
	const { mutateAsync: update } = useUpdate<Issue>();
	const { mutateAsync: create } = useCreate<IssueEvent>();
	const { mutateAsync: remove } = useDelete();
	const { statuses: tones } = useBlocksSettings();
	const { result: events, query: eventsQuery } = useInfiniteList<IssueEvent>({
		resource: "events",
		pagination: { pageSize: 5 },
		sorters: [{ field: "at", order: "desc" }],
		meta: { where: { field: "issueId", operator: "is", value: issueId ?? 0 } },
		queryOptions: { enabled: issueId !== null },
	});
	const { result: comments, query: commentsQuery } = useList<Comment>({
		resource: "comments",
		pagination: { mode: "off" },
		sorters: [{ field: "createdAt", order: "asc" }],
		meta: { where: { field: "issueId", operator: "is", value: issueId ?? 0 } },
		queryOptions: { enabled: issueId !== null },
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
				tone: tones.issue?.[String(after)],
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
		.flatMap((page) => page.data)
		.map(
			(event): ActivityItem => ({
				id: event.id,
				at: event.at,
				actor: { type: "user", name: users.find((user) => user.id === event.actorId)?.name ?? event.actorId },
				...describe(event),
			}),
		);

	const save = async (values: Partial<Issue>) => {
		const at = new Date().toISOString();
		const changes = Object.entries(values).map(([field, after]) => ({
			field,
			before: issue?.[field as keyof Issue] ?? null,
			after,
		}));

		await update({ resource: "issues", id: issueId ?? 0, values: { ...values, updatedAt: at } });
		await create({
			resource: "events",
			values: { issueId: issueId ?? 0, at, actorId: currentUserId, kind: "changed", changes },
		});
		await eventsQuery.refetch();
	};

	const userOf = (id: string) => users.find((user) => user.id === id) ?? { id, name: id };

	const thread = comments.data.map(
		(comment): ThreadComment => ({
			id: comment.id,
			author: userOf(comment.authorId),
			body: comment.body,
			createdAt: comment.createdAt,
			editedAt: comment.editedAt,
		}),
	);

	const thenRefetchComments = async (mutation: Promise<unknown>) => {
		await mutation;
		await commentsQuery.refetch();
	};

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
							currentUser={userOf(currentUserId)}
							mentionSearch={(query) => users.filter((user) => user.name.toLowerCase().includes(query.toLowerCase()))}
							onSubmit={({ body }) =>
								thenRefetchComments(
									create({
										resource: "comments",
										values: { issueId, authorId: currentUserId, body, createdAt: new Date().toISOString() },
									}),
								)
							}
							onEdit={(id, { body }) =>
								thenRefetchComments(
									update({ resource: "comments", id, values: { body, editedAt: new Date().toISOString() } }),
								)
							}
							onDelete={(id) => thenRefetchComments(remove({ resource: "comments", id }))}
						/>
					</Stack>

					<Stack gap="sm">
						<Title order={3} size="h5">
							Activity
						</Title>
						<ActivityTimeline
							items={activity}
							hasMore={events.hasNextPage}
							onLoadMore={() => eventsQuery.fetchNextPage()}
						/>
					</Stack>
				</Stack>
			)}
		</RecordDrawer>
	);
}
