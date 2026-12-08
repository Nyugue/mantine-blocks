import { Badge, Button, Group, Stack, Text, Title } from "@mantine/core";
import { IconCircleCheck, IconDownload, IconPencil, IconTrash } from "@tabler/icons-react";
import {
	AsyncState,
	BulkEditor,
	ColumnsMenu,
	ConfirmAction,
	CopyableText,
	ExportDialog,
	FilterBar,
	RelativeTime,
	ResourceGate,
	type SavedView,
	SavedViews,
	SelectionBar,
	type SelectionTarget,
	UserChip,
	useActions,
	useFieldColumns,
	useFilters,
	useFormatSettings,
	useRecordSelection,
	useResourceList,
	useResourceTable,
	ViewScope,
} from "mantine-blocks";
import { formatCount, formatNumber } from "mantine-blocks/core";
import { DataTable } from "mantine-datatable";
import { parseAsInteger, useQueryState } from "nuqs";
import { useTransition } from "react";
import { backend } from "./backend";
import type { Issue, User } from "./data";
import { IssueDrawer } from "./IssueDrawer";
import classes from "./IssuesPage.module.css";
import { useIssueFields } from "./issueFields";
import { NewIssue } from "./NewIssue";

const issueForms = { one: "issue", other: "issues" };

const viewDefaults = { sort: { field: "updatedAt", direction: "desc" as const }, pageSize: 25 };

export function meta() {
	return [{ title: "Issues | Tracker example | Mantine blocks" }];
}

export default function IssuesPage() {
	const { records: users } = useResourceList<User>({ resource: "users" });

	const fields = useIssueFields(users);

	return (
		<ViewScope urlKey="issues" fields={Object.values(fields)} defaultValue={viewDefaults}>
			<Issues users={users} fields={fields} />
		</ViewScope>
	);
}

function Issues({ users: userList, fields }: { users: User[]; fields: ReturnType<typeof useIssueFields> }) {
	const [{ locale }] = useFormatSettings();
	const { search, where } = useFilters();
	const issues = useResourceTable<Issue>({ resource: "issues" });
	const [issueId, setIssueId] = useQueryState("issue", parseAsInteger.withOptions({ history: "push" }));

	const users = new Map(userList.map((user) => [user.id, user]));

	const { records: views } = useResourceList<SavedView>({ resource: "views" });
	const [marking, startMarking] = useTransition();

	const selection = useRecordSelection({ records: issues.records, total: issues.total });
	const selected = (target: SelectionTarget<Issue>) =>
		"records" in target ? { ids: target.records.map((issue) => issue.id) } : { where: issues.whereOf(target.matching) };

	const markAsDone = () =>
		startMarking(async () => {
			await backend.issues.updateMany(selected(selection.target), {
				status: "done",
				updatedAt: new Date().toISOString(),
			});
			selection.clear();
		});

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
		[
			{
				accessor: "id",
				title: "Key",
				sortable: true,
				toggleable: false,
				draggable: false,
				width: 120,
				render: ({ id }) => <CopyableText value={`TRK-${id}`} size="xs" classNames={{ button: classes.copy }} />,
			},
			{ accessor: "title", sortable: true, noWrap: false },
			{ field: "status", width: 130 },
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
			<Group justify="space-between">
				<Title order={2}>Issues</Title>
				<NewIssue
					fields={[fields.status, fields.priority, fields.assigneeId, fields.estimate]}
					onCreated={(id) => setIssueId(id)}
				/>
			</Group>

			<SavedViews
				dataTable={dataTable}
				views={views}
				onSave={async ({ id, name, state }) => {
					const view =
						id === undefined ? await backend.views.create({ name, state }) : await backend.views.update(id, { state });

					return view.id;
				}}
				onDelete={async (id) => {
					await backend.views.remove(id);
				}}
			/>

			<FilterBar searchPlaceholder="Search issues" searchShortcut="/" withAdvanced>
				{issues.total !== undefined && (
					<Text size="sm" c="dimmed">
						{formatCount(issues.total, issueForms, locale)}
					</Text>
				)}
				<ColumnsMenu dataTable={dataTable} />
				<ExportDialog
					dataTable={dataTable}
					selection={selection}
					fileName="issues"
					title={(count) => `Export ${formatCount(count, issueForms, locale)}`}
					fetchMatching={issues.fetchMatching}
				>
					<Button variant="default" size="xs" leftSection={<IconDownload size="1em" aria-hidden />}>
						Export
					</Button>
				</ExportDialog>
			</FilterBar>

			<AsyncState
				error={issues.query.error}
				errorTitle="Couldn't load issues"
				onRetry={() => void issues.query.refetch()}
			>
				<DataTable<Issue>
					defaultColumnProps={{ noWrap: true }}
					withTableBorder
					borderRadius="md"
					highlightOnHover
					idAccessor="id"
					noRecordsText={search || where ? "No issues match these filters" : "No issues yet"}
					{...issues.props}
					{...dataTable}
					onRowClick={({ record }) => setIssueId(record.id)}
					{...selection.props}
				/>
			</AsyncState>

			<IssueDrawer
				issueId={issueId}
				page={issues.records}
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
						backend.issues.updateMany(selected(target), {
							[field]: field === "priority" ? Number(value) : value,
							updatedAt: new Date().toISOString(),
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
					loading={marking}
					onClick={markAsDone}
				>
					Mark as done
				</Button>
				<ConfirmAction
					label={`Delete issues (${formatNumber(selection.count, { locale })})`}
					consequence="This can't be undone."
					tone="danger"
					onConfirm={async () => {
						await backend.issues.removeMany(selected(selection.target));
						selection.clear();
					}}
				>
					<ResourceGate resource="issues" action="delete">
						<Button variant="subtle" color="danger" size="xs" leftSection={<IconTrash size={16} />}>
							Delete
						</Button>
					</ResourceGate>
				</ConfirmAction>
			</SelectionBar>
		</Stack>
	);
}
