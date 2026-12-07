import { Avatar, Group, Stack, Text, Title, Tooltip } from "@mantine/core";
import {
	AsyncState,
	FilterBar,
	FilterScope,
	KanbanBoard,
	type KanbanColumn,
	useFilters,
	useResourceList,
	useUrlFilterState,
} from "mantine-blocks";
import { parseAsInteger, useQueryState } from "nuqs";
import { type Issue, type IssueStatus, priorities, statuses, type User } from "./data";
import { IssueDrawer, type IssueFields } from "./IssueDrawer";
import { useIssueFields } from "./issueFields";
import { saveIssue } from "./saveIssue";

const columns = (Object.entries(statuses) as [IssueStatus, string][]).map(
	([id, title]): KanbanColumn<IssueStatus> => ({ id, title }),
);

const byPriority = (first: Issue, second: Issue) =>
	first.priority - second.priority || second.updatedAt.localeCompare(first.updatedAt);

export function meta() {
	return [{ title: "Board | Tracker example | Mantine blocks" }];
}

export default function BoardPage() {
	const filters = useUrlFilterState("board");
	const { records: users } = useResourceList<User>({ resource: "users" });
	const fields = useIssueFields(users);

	return (
		<FilterScope resource="issues" fields={Object.values(fields)} {...filters}>
			<Board users={users} fields={fields} />
		</FilterScope>
	);
}

function Board({ users, fields }: { users: User[]; fields: IssueFields }) {
	const { search, where } = useFilters();
	const conditions = [where, search && { field: "title", operator: "contains" as const, value: search }].filter(
		(condition) => !!condition,
	);
	const { records, query } = useResourceList<Issue>({ resource: "issues", where: { and: conditions } });
	const issues = records.toSorted(byPriority);
	const [issueId, setIssueId] = useQueryState("issue", parseAsInteger.withOptions({ history: "push" }));

	const assignees = new Map(users.map((user) => [user.id, user]));
	const ordered = columns.flatMap((column) => issues.filter((issue) => issue.status === column.id));

	return (
		<Stack gap="md">
			<Title order={2}>Board</Title>

			<FilterBar searchPlaceholder="Search issues" searchShortcut="/" />

			<AsyncState error={query.error} errorTitle="Couldn't load issues" onRetry={() => void query.refetch()}>
				<KanbanBoard
					columns={columns}
					items={issues}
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
