import { Avatar, Group, Stack, Text, Title, Tooltip } from "@mantine/core";
import { useList } from "@refinedev/core";
import {
	AsyncState,
	FilterBar,
	FilterScope,
	KanbanBoard,
	type KanbanColumn,
	useFilters,
	useFormatSettings,
} from "mantine-blocks";
import { useUrlFilterState } from "mantine-blocks/nuqs";
import { toCrudFilters } from "mantine-blocks/refine";
import { parseAsInteger, useQueryState } from "nuqs";
import { type Issue, type IssueStatus, priorities, statuses, type User } from "./data";
import { IssueDrawer, type IssueFields } from "./IssueDrawer";
import { useIssueFields } from "./issueFields";
import { useSaveIssue } from "./saveIssue";

const columns = (Object.entries(statuses) as [IssueStatus, string][]).map(
	([id, title]): KanbanColumn<IssueStatus> => ({ id, title }),
);

const sorters = [
	{ field: "priority", order: "asc" as const },
	{ field: "updatedAt", order: "desc" as const },
];

export function meta() {
	return [{ title: "Board | Tracker example | Mantine blocks" }];
}

export default function BoardPage() {
	const filters = useUrlFilterState("board");
	const { result: users } = useList<User>({ resource: "users", pagination: { mode: "off" } });
	const fields = useIssueFields(users.data);

	return (
		<FilterScope fields={Object.values(fields)} {...filters}>
			<Board users={users.data} fields={fields} />
		</FilterScope>
	);
}

function Board({ users, fields }: { users: User[]; fields: IssueFields }) {
	const { search, where } = useFilters();
	const [{ timeZone }] = useFormatSettings();
	const { result, query } = useList<Issue>({
		resource: "issues",
		pagination: { mode: "off" },
		sorters,
		filters: toCrudFilters(where, { timeZone }),
		meta: { search },
	});
	const [issueId, setIssueId] = useQueryState("issue", parseAsInteger.withOptions({ history: "push" }));
	const saveIssue = useSaveIssue();

	const assignees = new Map(users.map((user) => [user.id, user]));
	const ordered = columns.flatMap((column) => result.data.filter((issue) => issue.status === column.id));

	return (
		<Stack gap="md">
			<Title order={2}>Board</Title>

			<FilterBar searchPlaceholder="Search issues" searchShortcut="/" />

			<AsyncState error={query.error} errorTitle="Couldn't load issues" onRetry={() => void query.refetch()}>
				<KanbanBoard
					columns={columns}
					items={result.data}
					columnOf={(issue) => issue.status}
					onMove={async (issue, status) => {
						await saveIssue(issue, { status });
						await query.refetch();
					}}
					onCardClick={(issue) => setIssueId(issue.id)}
					renderCard={(issue) => (
						<IssueCard issue={issue} assignee={issue.assigneeId ? assignees.get(issue.assigneeId) : undefined} />
					)}
				/>
			</AsyncState>

			<IssueDrawer
				issueId={issueId}
				page={ordered}
				fields={fields}
				users={users}
				onOpen={(id) => setIssueId(id, { history: "replace" })}
				onClose={() => setIssueId(null)}
			/>
		</Stack>
	);
}

function IssueCard({ issue, assignee }: { issue: Issue; assignee: User | undefined }) {
	return (
		<Stack gap={4}>
			<Text size="xs" c="dimmed">
				TRK-{issue.id}
			</Text>
			<Text size="sm" fw={500} lineClamp={2}>
				{issue.title}
			</Text>
			<Group justify="space-between" gap="xs" wrap="nowrap">
				<Text size="xs" c="dimmed">
					{priorities.find((priority) => priority.value === issue.priority)?.label}
				</Text>
				{assignee && (
					<Tooltip label={assignee.name} withArrow>
						<Avatar name={assignee.name} color="initials" size="sm" />
					</Tooltip>
				)}
			</Group>
		</Stack>
	);
}
