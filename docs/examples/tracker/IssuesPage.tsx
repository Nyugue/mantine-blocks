import { Badge, Button, Group, Stack, Text, Title } from "@mantine/core";
import {
	useCreate,
	useDataProvider,
	useDelete,
	useDeleteMany,
	useList,
	useUpdate,
	useUpdateMany,
} from "@refinedev/core";
import { IconCircleCheck, IconDownload, IconPencil, IconTrash } from "@tabler/icons-react";
import {
	AsyncState,
	BulkEditor,
	ConfirmAction,
	CopyableId,
	FilterBar,
	FilterScope,
	RelativeTime,
	SelectionBar,
	type SelectionTarget,
	StatusBadge,
	UserChip,
	useActions,
	useFilters,
	useFormatSettings,
	useRecordSelection,
	type ViewControls,
} from "mantine-blocks";
import { type FieldDefinition, formatCount, formatNumber } from "mantine-blocks/core";
import { ColumnsMenu, ExportDialog, type SavedView, SavedViewsMenu, useFieldColumns } from "mantine-blocks/datatable";
import { useUrlViewState } from "mantine-blocks/nuqs";
import { DataTable } from "mantine-datatable";
import { parseAsInteger, useQueryState } from "nuqs";
import { useMemo } from "react";
import { type Issue, labels, priorities, statuses, type User } from "./data";
import { IssueDrawer, type IssueFields } from "./IssueDrawer";
import classes from "./IssuesPage.module.css";

const statusOptions = Object.entries(statuses).map(([value, label]) => ({ value, label }));
const priorityOptions = priorities.map(({ value, label }) => ({ value: `${value}`, label }));
const labelOptions = labels.map((label) => ({ value: label, label }));

const issueForms = { one: "issue", other: "issues" };

const viewDefaults = { sort: { field: "updatedAt", direction: "desc" as const }, pageSize: 25 };

export function meta() {
	return [{ title: "Issues | Tracker example | Mantine blocks" }];
}

export default function IssuesPage() {
	const view = useUrlViewState("issues", viewDefaults);

	const { result: usersResult } = useList<User>({ resource: "users", pagination: { mode: "off" } });

	const fields = useMemo(
		() =>
			({
				status: { name: "status", label: "Status", type: "enum", options: statusOptions },
				priority: { name: "priority", label: "Priority", type: "enum", options: priorityOptions, sortable: true },
				assigneeId: {
					name: "assigneeId",
					label: "Assignee",
					type: "relation",
					options: usersResult.data.map(({ id, name }) => ({ value: id, label: name })),
				},
				labels: { name: "labels", label: "Labels", type: "enum", options: labelOptions },
				estimate: { name: "estimate", label: "Estimate", type: "number" },
				updatedAt: { name: "updatedAt", label: "Updated", type: "date", sortable: true },
			}) satisfies Record<string, FieldDefinition> & IssueFields,
		[usersResult.data],
	);

	return (
		<FilterScope fields={Object.values(fields)} {...view.scope}>
			<Issues users={usersResult.data} view={view} fields={fields} />
		</FilterScope>
	);
}

function Issues({ users: userList, view, fields }: { users: User[]; view: ViewControls; fields: IssueFields }) {
	const { table } = view;
	const [{ locale }] = useFormatSettings();
	const { search, where } = useFilters();
	const sorters = table.sort ? [{ field: table.sort.field, order: table.sort.direction }] : [];

	const { query, result } = useList<Issue>({
		resource: "issues",
		pagination: { currentPage: table.page, pageSize: table.pageSize },
		sorters,
		meta: { where, search },
	});
	const dataProvider = useDataProvider();
	const [issueId, setIssueId] = useQueryState("issue", parseAsInteger.withOptions({ history: "push" }));

	const users = new Map(userList.map((user) => [user.id, user]));

	const { mutateAsync: updateManyAsync, mutation: update } = useUpdateMany<Issue>();
	const { mutateAsync: deleteMany } = useDeleteMany<Issue>();

	const { result: views } = useList<SavedView>({ resource: "views", pagination: { mode: "off" } });
	const { mutateAsync: createView } = useCreate<SavedView>();
	const { mutateAsync: updateView } = useUpdate<SavedView>();
	const { mutateAsync: deleteView } = useDelete<SavedView>();

	const selection = useRecordSelection({ records: result.data, total: result.total });
	const selected = (target: SelectionTarget<Issue>) =>
		"records" in target ? { ids: target.records.map((issue) => issue.id) } : { ids: [], meta: target.matching };

	const markAsDone = async () => {
		await updateManyAsync({
			resource: "issues",
			...selected(selection.target),
			values: { status: "done", updatedAt: new Date().toISOString() },
		});
		selection.clear();
	};

	useActions([
		{
			id: "mark-selected-done",
			label: "Mark selected as done",
			group: "Issues",
			icon: <IconCircleCheck size="1em" />,
			shortcut: "shift+D",
			disabledReason: selection.count === 0 ? "Select issues first" : undefined,
			run: markAsDone,
		},
	]);

	const dataTable = useFieldColumns<Issue>(
		table,
		[
			{
				accessor: "id",
				title: "Key",
				sortable: true,
				toggleable: false,
				draggable: false,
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
		],
		{ storeColumnsKey: "tracker-issues" },
	);

	return (
		<Stack gap="md">
			<Title order={2}>Issues</Title>

			<FilterBar searchPlaceholder="Search issues" searchShortcut="/" withAdvanced>
				{result.total !== undefined && (
					<Text size="sm" c="dimmed">
						{formatCount(result.total, issueForms, locale)}
					</Text>
				)}
				<SavedViewsMenu
					view={view}
					dataTable={dataTable}
					views={views.data}
					onSave={async ({ id, name, state }) => {
						const { data } =
							id === undefined
								? await createView({ resource: "views", values: { name, state } })
								: await updateView({ resource: "views", id, values: { state } });

						return data.id;
					}}
					onDelete={async (id) => {
						await deleteView({ resource: "views", id });
					}}
				/>
				<ColumnsMenu dataTable={dataTable} />
				<ExportDialog
					dataTable={dataTable}
					selection={selection}
					fileName="issues"
					title={(count) => `Export ${formatCount(count, issueForms, locale)}`}
					fetchMatching={async (matching) => {
						const { data } = await dataProvider().getList<Issue>({
							resource: "issues",
							pagination: { mode: "off" },
							sorters,
							meta: matching,
						});

						return data;
					}}
				>
					<Button variant="default" size="xs" leftSection={<IconDownload size="1em" aria-hidden />}>
						Export
					</Button>
				</ExportDialog>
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
					onRowClick={({ record }) => setIssueId(record.id)}
					{...selection.props}
				/>
			</AsyncState>

			<IssueDrawer
				issueId={issueId}
				page={result.data}
				fields={fields}
				users={userList}
				onOpen={(id) => setIssueId(id, { history: "replace" })}
				onClose={() => setIssueId(null)}
			/>

			<SelectionBar selection={selection} aria-label="Selected issues">
				<BulkEditor
					selection={selection}
					fields={["status", "priority", "assigneeId"]}
					recordLabel={(issue) => issue.title}
					onApply={({ field, value, target }) =>
						updateManyAsync({
							resource: "issues",
							...selected(target),
							values: { [field]: field === "priority" ? Number(value) : value, updatedAt: new Date().toISOString() },
						})
					}
				>
					<Button variant="subtle" size="xs" leftSection={<IconPencil size={16} />}>
						Edit
					</Button>
				</BulkEditor>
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
					label={`Delete issues (${formatNumber(selection.count, { locale })})`}
					consequence="This can't be undone."
					tone="danger"
					onConfirm={async () => {
						await deleteMany({ resource: "issues", ...selected(selection.target) });
						selection.clear();
					}}
				>
					<Button variant="subtle" color="danger" size="xs" leftSection={<IconTrash size={16} />}>
						Delete
					</Button>
				</ConfirmAction>
			</SelectionBar>
		</Stack>
	);
}
