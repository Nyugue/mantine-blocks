import { Group, Stack, Table } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { DateText } from "../../DateText/DateText";
import { FilterScope } from "../../FilterScope/FilterScope";
import { MoneyText } from "../../MoneyText/MoneyText";
import { RelationFilter } from "../RelationFilter";

const code = `
import { Group, Stack, Table } from "@mantine/core";
import { DateText, FilterScope, MoneyText, RelationFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const people = [
  { id: "usr_1", name: "Ada Moreau" },
  { id: "usr_2", name: "Bruno Silva" },
  { id: "usr_3", name: "Chloé Martin" },
];

const statusLabels: Record<string, string> = { open: "Open", doing: "Doing", done: "Done" };

const issues = [
  {
    id: 1,
    title: "Login fails on Safari",
    status: "open",
    estimate: 3,
    budget: 120000,
    createdAt: "2026-11-27",
    assignee: { id: "usr_1", name: "Ada Moreau" },
    blocked: true,
  },
  {
    id: 2,
    title: "Export times out",
    status: "doing",
    estimate: 8,
    budget: 450000,
    createdAt: "2026-11-12",
    assignee: { id: "usr_2", name: "Bruno Silva" },
    blocked: false,
  },
  {
    id: 3,
    title: "Typo on the pricing page",
    status: "done",
    estimate: 1,
    budget: 15000,
    createdAt: "2026-10-03",
    assignee: { id: "usr_1", name: "Ada Moreau" },
    blocked: false,
  },
  {
    id: 4,
    title: "Invoice PDF is blank",
    status: "open",
    estimate: 5,
    budget: 230000,
    createdAt: "2026-11-28",
    assignee: { id: "usr_3", name: "Chloé Martin" },
    blocked: false,
  },
];

function IssueTable() {
  const { where } = useFilters();

  return (
    <Table.ScrollContainer minWidth={640}>
      <Table
        data={{
          head: ["Title", "Status", "Estimate", "Budget", "Created", "Assignee", "Blocked"],
          body: issues
            .filter((issue) => matchFilters(issue, where))
            .map((issue) => [
              issue.title,
              statusLabels[issue.status],
              issue.estimate,
              <MoneyText key="budget" amount={issue.budget} />,
              <DateText key="created" value={issue.createdAt} />,
              issue.assignee.name,
              issue.blocked ? "Yes" : "No",
            ]),
        }}
      />
    </Table.ScrollContainer>
  );
}

function Demo() {
  return (
    <FilterScope fields={[]}>
      <Stack>
        <Group align="flex-end">
          <RelationFilter field="assignee" label="Assignee" options={people} />
          <RelationFilter field="assignee" label="Assignee" options={people} variant="chip" />
        </Group>
        <IssueTable />
      </Stack>
    </FilterScope>
  );
}
`;

const people = [
	{ id: "usr_1", name: "Ada Moreau" },
	{ id: "usr_2", name: "Bruno Silva" },
	{ id: "usr_3", name: "Chloé Martin" },
];

const statusLabels: Record<string, string> = { open: "Open", doing: "Doing", done: "Done" };

const issues = [
	{
		id: 1,
		title: "Login fails on Safari",
		status: "open",
		estimate: 3,
		budget: 120000,
		createdAt: "2026-11-27",
		assignee: { id: "usr_1", name: "Ada Moreau" },
		blocked: true,
	},
	{
		id: 2,
		title: "Export times out",
		status: "doing",
		estimate: 8,
		budget: 450000,
		createdAt: "2026-11-12",
		assignee: { id: "usr_2", name: "Bruno Silva" },
		blocked: false,
	},
	{
		id: 3,
		title: "Typo on the pricing page",
		status: "done",
		estimate: 1,
		budget: 15000,
		createdAt: "2026-10-03",
		assignee: { id: "usr_1", name: "Ada Moreau" },
		blocked: false,
	},
	{
		id: 4,
		title: "Invoice PDF is blank",
		status: "open",
		estimate: 5,
		budget: 230000,
		createdAt: "2026-11-28",
		assignee: { id: "usr_3", name: "Chloé Martin" },
		blocked: false,
	},
];

function IssueTable() {
	const { where } = useFilters();

	return (
		<Table.ScrollContainer minWidth={640}>
			<Table
				data={{
					head: ["Title", "Status", "Estimate", "Budget", "Created", "Assignee", "Blocked"],
					body: issues
						.filter((issue) => matchFilters(issue, where))
						.map((issue) => [
							issue.title,
							statusLabels[issue.status],
							issue.estimate,
							<MoneyText key="budget" amount={issue.budget} />,
							<DateText key="created" value={issue.createdAt} />,
							issue.assignee.name,
							issue.blocked ? "Yes" : "No",
						]),
				}}
			/>
		</Table.ScrollContainer>
	);
}

function Demo() {
	return (
		<FilterScope fields={[]}>
			<Stack>
				<Group align="flex-end">
					<RelationFilter field="assignee" label="Assignee" options={people} />
					<RelationFilter field="assignee" label="Assignee" options={people} variant="chip" />
				</Group>
				<IssueTable />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
