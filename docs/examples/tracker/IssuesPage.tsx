import { ActionBar, Alert, Badge, Button, Group, Stack, Text, Title } from "@mantine/core";
import { useDeleteMany, useList, useTable, useUpdateMany } from "@refinedev/core";
import { IconCircleCheck, IconTrash } from "@tabler/icons-react";
import {
	ConfirmAction,
	CopyableId,
	FilterBar,
	FilterScope,
	RelativeTime,
	StatusBadge,
	UserChip,
	useFilters,
	useFormatSettings,
} from "mantine-blocks";
import { type FieldDefinition, formatNumber } from "mantine-blocks/core";
import { useUrlFilterState } from "mantine-blocks/nuqs";
import { DataTable, type DataTableColumn } from "mantine-datatable";
import { useMemo, useState } from "react";
import { type Issue, labels, priorities, statuses, type User } from "./data";
import classes from "./IssuesPage.module.css";

const statusOptions = Object.entries(statuses).map(([value, label]) => ({ value, label }));
const priorityOptions = priorities.map(({ value, label }) => ({ value: `${value}`, label }));
const labelOptions = labels.map((label) => ({ value: label, label }));

export function meta() {
	return [{ title: "Issues | Tracker example | Mantine blocks" }];
}

export default function IssuesPage() {
	const urlState = useUrlFilterState("issues");

	const { result: usersResult } = useList<User>({ resource: "users", pagination: { mode: "off" } });

	const fields = useMemo<FieldDefinition[]>(
		() => [
			{ name: "status", label: "Status", type: "enum", options: statusOptions },
			{ name: "priority", label: "Priority", type: "enum", options: priorityOptions },
			{
				name: "assigneeId",
				label: "Assignee",
				type: "relation",
				options: usersResult.data.map(({ id, name }) => ({ value: id, label: name })),
			},
			{ name: "labels", label: "Labels", type: "enum", options: labelOptions },
			{ name: "estimate", label: "Estimate", type: "number" },
			{ name: "updatedAt", label: "Updated", type: "date" },
		],
		[usersResult.data],
	);

	return (
		<FilterScope fields={fields} {...urlState}>
			<Issues users={usersResult.data} />
		</FilterScope>
	);
}

function Issues({ users: userList }: { users: User[] }) {
	const [{ locale }] = useFormatSettings();
	const { search, where } = useFilters();

	const { tableQuery, result, currentPage, setCurrentPage, pageSize, setPageSize, sorters, setSorters } =
		useTable<Issue>({
			resource: "issues",
			pagination: { pageSize: 25 },
			sorters: { initial: [{ field: "updatedAt", order: "desc" }] },
			meta: { where, search },
			syncWithLocation: false,
		});

	const filterKey = JSON.stringify([search, where]);
	const [pagedFilterKey, setPagedFilterKey] = useState(filterKey);

	if (filterKey !== pagedFilterKey) {
		setPagedFilterKey(filterKey);
		setCurrentPage(1);
	}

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

	const columns: DataTableColumn<Issue>[] = [
		{
			accessor: "id",
			title: "Key",
			sortable: true,
			width: 120,
			noWrap: true,
			render: ({ id }) => <CopyableId value={`TRK-${id}`} size="xs" classNames={{ button: classes.copy }} />,
		},
		{ accessor: "title", sortable: true },
		{
			accessor: "status",
			width: 130,
			noWrap: true,
			render: ({ status }) => (
				<StatusBadge namespace="issue" value={status}>
					{statuses[status]}
				</StatusBadge>
			),
		},
		{
			accessor: "priority",
			sortable: true,
			noWrap: true,
			render: ({ priority }) => (
				<Text size="sm" c={priority === 0 ? "dimmed" : undefined}>
					{priorities.find((item) => item.value === priority)?.label}
				</Text>
			),
		},
		{
			accessor: "assigneeId",
			title: "Assignee",
			noWrap: true,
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
			accessor: "labels",
			noWrap: true,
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
		{
			accessor: "updatedAt",
			title: "Updated",
			sortable: true,
			noWrap: true,
			render: ({ updatedAt }) => <RelativeTime value={updatedAt} size="sm" />,
		},
	];

	const sort = sorters[0];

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

			{tableQuery.isError ? (
				<Alert color="red" title="Couldn't load issues">
					<Stack gap="xs" align="start">
						<Text size="sm">{tableQuery.error.message}</Text>
						<Button size="xs" variant="default" onClick={() => void tableQuery.refetch()}>
							Try again
						</Button>
					</Stack>
				</Alert>
			) : (
				<DataTable<Issue>
					withTableBorder
					borderRadius="md"
					highlightOnHover
					minHeight={result.data.length === 0 ? 240 : undefined}
					idAccessor="id"
					records={result.data}
					columns={columns}
					fetching={tableQuery.isFetching}
					noRecordsText={search || where ? "No issues match these filters" : "No issues yet"}
					sortStatus={{ columnAccessor: sort?.field ?? "updatedAt", direction: sort?.order ?? "desc" }}
					onSortStatusChange={({ columnAccessor, direction }) =>
						setSorters([{ field: String(columnAccessor), order: direction }])
					}
					page={currentPage}
					onPageChange={setCurrentPage}
					totalRecords={result.total ?? 0}
					recordsPerPage={pageSize}
					recordsPerPageOptions={[10, 25, 50]}
					onRecordsPerPageChange={(size) => {
						setPageSize(size);
						setCurrentPage(1);
					}}
					selectedRecords={selected}
					onSelectedRecordsChange={setSelected}
				/>
			)}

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
