import type { MantineDemo } from "@mantinex/demo";
import { IconCheck } from "@tabler/icons-react";
import { useState } from "react";
import { RecordTable } from "../RecordTable";

interface Issue {
	id: string;
	title: string;
	status: string;
	assignee: string;
}

const statusOptions = [
	{ value: "doing", label: "In progress" },
	{ value: "todo", label: "Todo" },
	{ value: "done", label: "Done" },
];

const initialIssues: Issue[] = [
	{ id: "ENG-412", title: "Login fails on Safari", status: "todo", assignee: "Ada" },
	{ id: "ENG-409", title: "Export times out on large accounts", status: "doing", assignee: "Grace" },
	{ id: "ENG-405", title: "Invoice PDF is blank", status: "todo", assignee: "Linus" },
	{ id: "ENG-401", title: "Typo on the pricing page", status: "done", assignee: "Ada" },
	{ id: "ENG-398", title: "Search ignores accents", status: "doing", assignee: "Margaret" },
];

function Demo() {
	const [issues, setIssues] = useState(initialIssues);

	const move = (id: string, status: string) =>
		setIssues((current) => current.map((issue) => (issue.id === id ? { ...issue, status } : issue)));

	return (
		<RecordTable<Issue>
			records={issues}
			groupBy="status"
			columns={[
				{ accessor: "id", title: "Issue" },
				{ accessor: "title", title: "Title" },
				{ accessor: "assignee", title: "Assignee" },
				{ accessor: "status", type: "enum", options: statusOptions, hidden: true },
			]}
			rowActions={(issue) => [
				issue.status !== "done" && {
					label: `Close ${issue.id}`,
					icon: <IconCheck size="1em" aria-hidden />,
					doneMessage: `${issue.id} closed`,
					run: () => {
						move(issue.id, "done");

						return issue.status;
					},
					undo: (status: string) => move(issue.id, status),
				},
			]}
		/>
	);
}

const code = `
import { IconCheck } from "@tabler/icons-react";
import { useState } from "react";
import { RecordTable } from "mantine-blocks";

interface Issue {
  id: string;
  title: string;
  status: string;
  assignee: string;
}

const statusOptions = [
  { value: "doing", label: "In progress" },
  { value: "todo", label: "Todo" },
  { value: "done", label: "Done" },
];

const initialIssues: Issue[] = [
  { id: "ENG-412", title: "Login fails on Safari", status: "todo", assignee: "Ada" },
  { id: "ENG-409", title: "Export times out on large accounts", status: "doing", assignee: "Grace" },
  { id: "ENG-405", title: "Invoice PDF is blank", status: "todo", assignee: "Linus" },
  { id: "ENG-401", title: "Typo on the pricing page", status: "done", assignee: "Ada" },
  { id: "ENG-398", title: "Search ignores accents", status: "doing", assignee: "Margaret" },
];

function Demo() {
  const [issues, setIssues] = useState(initialIssues);

  const move = (id: string, status: string) =>
    setIssues((current) => current.map((issue) => (issue.id === id ? { ...issue, status } : issue)));

  return (
    <RecordTable<Issue>
      records={issues}
      groupBy="status"
      columns={[
        { accessor: "id", title: "Issue" },
        { accessor: "title", title: "Title" },
        { accessor: "assignee", title: "Assignee" },
        // Orders and names the groups, without a column of its own
        { accessor: "status", type: "enum", options: statusOptions, hidden: true },
      ]}
      rowActions={(issue) => [
        issue.status !== "done" && {
          label: \`Close \${issue.id}\`,
          icon: <IconCheck size="1em" aria-hidden />,
          doneMessage: \`\${issue.id} closed\`,
          run: () => {
            move(issue.id, "done");

            return issue.status;
          },
          // Gets what run returned
          undo: (status: string) => move(issue.id, status),
        },
      ]}
    />
  );
}
`;

export const groups: MantineDemo = { type: "code", component: Demo, code };
