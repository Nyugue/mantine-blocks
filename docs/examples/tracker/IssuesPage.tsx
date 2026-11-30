import { ActionBar, Badge, Button, Group, Stack, Text, Title } from "@mantine/core";
import { useDeleteMany, useList, useUpdateMany } from "@refinedev/core";
import { IconCircleCheck, IconTrash } from "@tabler/icons-react";
import {
	AsyncState,
	ConfirmAction,
	CopyableId,
	FilterBar,
	FilterScope,
	RelativeTime,
	StatusBadge,
	UserChip,
	useFieldColumns,
	useFilters,
	useFormatSettings,
	type ViewControls,
} from "mantine-blocks";
import { type FieldDefinition, formatNumber } from "mantine-blocks/core";
import { useUrlViewState } from "mantine-blocks/nuqs";
import { DataTable } from "mantine-datatable";
import { useMemo, useState } from "react";
import { type Issue, labels, priorities, statuses, type User } from "./data";
import classes from "./IssuesPage.module.css";

const statusOptions = Object.entries(statuses).map(([value, label]) => ({ value, label }));
const priorityOptions = priorities.map(({ value, label }) => ({ value: `${value}`, label }));
const labelOptions = labels.map((label) => ({ value: label, label }));

const viewDefaults = { sort: { field: "updatedAt", direction: "desc" as const }, pageSize: 25 };

export function meta() {
	return [{ title: "Issues | Tracker example | Mantine blocks" }];
}

export default function IssuesPage() {
	const view = useUrlViewState("issues", viewDefaults);

	const { result: usersResult } = useList<User>({ resource: "users", pagination: { mode: "off" } });

	const fields = useMemo<FieldDefinition[]>(
		() => [
			{ name: "status", label: "Status", type: "enum", options: statusOptions },
			{ name: "priority", label: "Priority", type: "enum", options: priorityOptions, sortable: true },
			{
				name: "assigneeId",
				label: "Assignee",
				type: "relation",
				options: usersResult.data.map(({ id, name }) => ({ value: id, label: name })),
			},
			{ name: "labels", label: "Labels", type: "enum", options: labelOptions },
			{ name: "estimate", label: "Estimate", type: "number" },
			{ name: "updatedAt", label: "Updated", type: "date", sortable: true },
		],
		[usersResult.data],
	);

	return (
		<FilterScope fields={fields} {...view.scope}>
			<Issues users={usersResult.data} table={view.table} />
		</FilterScope>
	);
}

function Issues({ users: userList, table }: { users: User[]; table: ViewControls["table"] }) {
	const [{ locale }] = useFormatSettings();
	const { search, where } = useFilters();

	const { query, result } = useList<Issue>({
		resource: "issues",
		pagination: { currentPage: table.page, pageSize: table.pageSize },
		sorters: table.sort ? [{ field: table.sort.field, order: table.sort.direction }] : [],
		meta: { where, search },
	});

	const users = new Map(userList.map((user) => [user.id, user]));

	const { mutate: updateMany, mutation: update } = useUpdateMany<Issue>();
	const { mutateAsync: deleteMany } = useDeleteMany<Issue>();

	const [selected, setSelected] = useState<Issue[]>([]);

	const markAsDone = () =>
		updateMany(
			{
				resource: "issues",
				ids: selected.map((issue) => issue.id),
				values: { status: "done", updatedAt: new Date().toISOString() },
			},
			{ onSuccess: () => setSelected([]) },
		);

	const dataTable = useFieldColumns<Issue>(table, [
		{
			accessor: "id",
			title: "Key",
			sortable: true,
			width: 120,
			render: ({ id }) => <CopyableId value={`TRK-${id}`} size="xs" classNames={{ button: classes.copy }} />,
		},
		{ accessor: "title", sortable: true, noWrap: false },
		{
			field: "status",
			width: 130,
			render: ({ status }) => (
				<StatusBadge namespace="issue" value={status}>
					{statuses[status]}
				</StatusBadge>
			),
		},
		"priority",
		{
			field: "assigneeId",
			render: ({ assigneeId }) => {
				const user = assigneeId ? users.get(assigneeId) : undefined;

				return user ? (
					<UserChip user={user} />
				) : (
					<Text size="sm" c="dimmed">
						Unassigned
					</Text>
				);
			},
		},
		{
			field: "labels",
			render: ({ labels }) => (
				<Group gap={4} wrap="nowrap">
					{labels.map((label) => (
						<Badge key={label} variant="outline" color="gray" size="sm" miw="max-content">
							{label}
						</Badge>
					))}
				</Group>
			),
		},
		{ field: "updatedAt", render: ({ updatedAt }) => <RelativeTime value={updatedAt} size="sm" /> },
	]);

	return (
		<Stack gap="md">
			<Title order={2}>Issues</Title>

			<FilterBar searchPlaceholder="Search issues" withAdvanced>
				{result.total !== undefined && (
					<Text size="sm" c="dimmed">
						{result.total} {result.total === 1 ? "issue" : "issues"}
					</Text>
				)}
			</FilterBar>

			<AsyncState error={query.error} errorTitle="Couldn't load issues" onRetry={() => void query.refetch()}>
				<DataTable<Issue>
					defaultColumnProps={{ noWrap: true }}
					withTableBorder
					borderRadius="md"
					highlightOnHover
					minHeight={result.data.length === 0 ? 240 : undefined}
					idAccessor="id"
					records={result.data}
					fetching={query.isFetching}
					noRecordsText={search || where ? "No issues match these filters" : "No issues yet"}
					{...dataTable}
					totalRecords={result.total ?? 0}
					recordsPerPageOptions={[10, 25, 50]}
					selectedRecords={selected}
					onSelectedRecordsChange={setSelected}
				/>
			</AsyncState>

			<ActionBar opened={selected.length > 0} onClose={() => setSelected([])} aria-label="Selected issues">
				<Text size="sm" fw={500} px="xs">
					{selected.length} selected
				</Text>
				<ActionBar.Divider />
				<Button
					variant="subtle"
					size="xs"
					leftSection={<IconCircleCheck size={16} />}
					loading={update.isPending}
					onClick={markAsDone}
				>
					Mark as done
				</Button>
				<ConfirmAction
					label={`Delete issues (${formatNumber(selected.length, { locale })})`}
					consequence="This can't be undone."
					tone="danger"
					onConfirm={async () => {
						await deleteMany({ resource: "issues", ids: selected.map((issue) => issue.id) });
						setSelected([]);
					}}
				>
					<Button variant="subtle" color="danger" size="xs" leftSection={<IconTrash size={16} />}>
						Delete
					</Button>
				</ConfirmAction>
				<ActionBar.CloseButton aria-label="Clear selection" />
			</ActionBar>
		</Stack>
	);
}
