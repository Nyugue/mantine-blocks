import {
	ActionBar,
	Alert,
	Avatar,
	Badge,
	Button,
	Group,
	MultiSelect,
	Stack,
	Text,
	TextInput,
	Title,
} from "@mantine/core";
import { useDebouncedCallback } from "@mantine/hooks";
import { getDefaultFilter, type LogicalFilter, useList, useTable, useUpdateMany } from "@refinedev/core";
import { IconCircleCheck, IconSearch } from "@tabler/icons-react";
import { CopyableId } from "mantine-blocks";
import { DataTable, type DataTableColumn } from "mantine-datatable";
import { useState } from "react";
import { type Issue, labels, priorities, statuses, type User } from "./data";

// Until FilterBar, StatusBadge and the core formatters exist (steps 1, 2 and 7), this page wires
// plain Mantine inputs to Refine's filters and formats dates itself.

const relativeTimeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const units: [Intl.RelativeTimeFormatUnit, number][] = [
	["year", 365 * 24 * 3600],
	["month", 30 * 24 * 3600],
	["week", 7 * 24 * 3600],
	["day", 24 * 3600],
	["hour", 3600],
	["minute", 60],
];

function relativeTime(iso: string) {
	const seconds = (Date.parse(iso) - Date.now()) / 1000;
	const [unit, size] = units.find(([, size]) => Math.abs(seconds) >= size) ?? ["second", 1];

	return relativeTimeFormat.format(Math.round(seconds / size), unit);
}

export function meta() {
	return [{ title: "Issues | Tracker example | Mantine blocks" }];
}

export default function IssuesPage() {
	const {
		tableQuery,
		result,
		currentPage,
		setCurrentPage,
		pageSize,
		setPageSize,
		sorters,
		setSorters,
		filters,
		setFilters,
	} = useTable<Issue>({
		resource: "issues",
		pagination: { pageSize: 25 },
		sorters: { initial: [{ field: "updatedAt", order: "desc" }] },
	});

	const { result: usersResult } = useList<User>({ resource: "users", pagination: { mode: "off" } });
	const users = new Map(usersResult.data.map((user) => [user.id, user]));

	const { mutate: updateMany, mutation: update } = useUpdateMany<Issue>();
	const [selected, setSelected] = useState<Issue[]>([]);

	const [search, setSearch] = useState(() => String(getDefaultFilter("title", filters, "contains") ?? ""));

	// Refine drops a filter whose value is undefined
	const setFilter = (field: string, operator: LogicalFilter["operator"], value: string | string[]) => {
		setFilters([{ field, operator, value: value.length === 0 ? undefined : value }]);
		setCurrentPage(1);
	};

	const applySearch = useDebouncedCallback((value: string) => setFilter("title", "contains", value.trim()), 300);

	const clearFilters = () => {
		setSearch("");
		setFilters([], "replace");
		setCurrentPage(1);
	};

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
			render: ({ id }) => <CopyableId value={`TRK-${id}`} size="xs" />,
		},
		{ accessor: "title", sortable: true },
		{
			accessor: "status",
			width: 130,
			render: ({ status }) => {
				const option = statuses.find((item) => item.value === status);

				return (
					<Badge variant="light" color={option?.color}>
						{option?.label ?? status}
					</Badge>
				);
			},
		},
		{
			accessor: "priority",
			sortable: true,
			render: ({ priority }) => (
				<Text size="sm" c={priority === 0 ? "dimmed" : undefined}>
					{priorities.find((item) => item.value === priority)?.label}
				</Text>
			),
		},
		{
			accessor: "assigneeId",
			title: "Assignee",
			render: ({ assigneeId }) => {
				const user = assigneeId ? users.get(assigneeId) : undefined;

				return user ? (
					<Group gap="xs" wrap="nowrap">
						<Avatar name={user.name} color="initials" size="sm" />
						<Text size="sm">{user.name}</Text>
					</Group>
				) : (
					<Text size="sm" c="dimmed">
						Unassigned
					</Text>
				);
			},
		},
		{
			accessor: "labels",
			render: ({ labels }) => (
				<Group gap={4} wrap="nowrap">
					{labels.map((label) => (
						<Badge key={label} variant="outline" color="gray" size="sm">
							{label}
						</Badge>
					))}
				</Group>
			),
		},
		{
			accessor: "estimate",
			sortable: true,
			textAlign: "right",
			render: ({ estimate }) => estimate ?? "–",
		},
		{
			accessor: "updatedAt",
			title: "Updated",
			sortable: true,
			render: ({ updatedAt }) => (
				<Text size="sm" title={new Date(updatedAt).toLocaleString("en")}>
					{relativeTime(updatedAt)}
				</Text>
			),
		},
	];

	const sort = sorters[0];

	return (
		<Stack gap="md">
			<Group justify="space-between" align="baseline">
				<Title order={2}>Issues</Title>
				{result.total !== undefined && (
					<Text size="sm" c="dimmed">
						{result.total} {result.total === 1 ? "issue" : "issues"}
					</Text>
				)}
			</Group>

			<Group gap="sm" align="end">
				<TextInput
					aria-label="Search issues"
					placeholder="Search titles"
					leftSection={<IconSearch size={16} />}
					value={search}
					onChange={(event) => {
						setSearch(event.currentTarget.value);
						applySearch(event.currentTarget.value);
					}}
				/>
				{[
					{ field: "status", label: "Status", data: statuses },
					{
						field: "priority",
						label: "Priority",
						data: priorities.map(({ value, label }) => ({ value: `${value}`, label })),
					},
					{
						field: "assigneeId",
						label: "Assignee",
						data: usersResult.data.map(({ id, name }) => ({ value: id, label: name })),
					},
					{ field: "labels", label: "Labels", data: labels },
				].map(({ field, label, data }) => (
					<MultiSelect
						key={field}
						aria-label={label}
						placeholder={label}
						data={data}
						value={(getDefaultFilter(field, filters, "in") ?? []).map(String)}
						onChange={(value) => setFilter(field, "in", value)}
						clearable
						searchable
					/>
				))}
				{filters.length > 0 && (
					<Button variant="subtle" onClick={clearFilters}>
						Clear filters
					</Button>
				)}
			</Group>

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
					noRecordsText={filters.length > 0 ? "No issues match these filters" : "No issues yet"}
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
				<ActionBar.CloseButton aria-label="Clear selection" />
			</ActionBar>
		</Stack>
	);
}
