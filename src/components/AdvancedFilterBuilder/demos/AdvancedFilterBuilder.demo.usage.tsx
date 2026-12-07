import { Stack, Table } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { type FilterState, useFilters } from "../../../shared/filterScope";
import { DateText } from "../../DateText/DateText";
import { FilterScope } from "../../FilterScope/FilterScope";
import { MoneyText } from "../../MoneyText/MoneyText";
import { AdvancedFilterBuilder } from "../AdvancedFilterBuilder";

const code = `
import { Stack, Table } from "@mantine/core";
import { AdvancedFilterBuilder, DateText, FilterScope, type FilterState, MoneyText, useFilters } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";

const fields: FieldDefinition[] = [
  {
    name: "status",
    label: "Status",
    type: "enum",
    filterable: true,
    options: [
      { value: "open", label: "Open" },
      { value: "doing", label: "Doing" },
      { value: "done", label: "Done" },
    ],
  },
  {
    name: "assignee",
    label: "Assignee",
    type: "relation",
    filterable: true,
    options: [
      { value: "usr_1", label: "Ada Moreau" },
      { value: "usr_2", label: "Bruno Silva" },
      { value: "usr_3", label: "Chloé Martin" },
    ],
  },
  { name: "estimate", label: "Estimate", type: "number", filterable: true },
  { name: "budget", label: "Budget", type: "money", filterable: true },
  { name: "createdAt", label: "Created", type: "date", filterable: true },
  { name: "blocked", label: "Blocked", type: "boolean", filterable: true },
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

const defaultValue: FilterState = {
  search: "",
  where: {
    and: [
      { field: "status", operator: "isAnyOf", value: ["open", "doing"] },
      {
        or: [
          { field: "estimate", operator: "greaterThan", value: 4 },
          { field: "blocked", operator: "isTrue" },
        ],
      },
    ],
  },
};

function Issues() {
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
    <FilterScope fields={fields} defaultValue={defaultValue}>
      <Stack>
        <AdvancedFilterBuilder />
        <Issues />
      </Stack>
    </FilterScope>
  );
}
`;

const fields: FieldDefinition[] = [
	{
		name: "status",
		label: "Status",
		type: "enum",
		filterable: true,
		options: [
			{ value: "open", label: "Open" },
			{ value: "doing", label: "Doing" },
			{ value: "done", label: "Done" },
		],
	},
	{
		name: "assignee",
		label: "Assignee",
		type: "relation",
		filterable: true,
		options: [
			{ value: "usr_1", label: "Ada Moreau" },
			{ value: "usr_2", label: "Bruno Silva" },
			{ value: "usr_3", label: "Chloé Martin" },
		],
	},
	{ name: "estimate", label: "Estimate", type: "number", filterable: true },
	{ name: "budget", label: "Budget", type: "money", filterable: true },
	{ name: "createdAt", label: "Created", type: "date", filterable: true },
	{ name: "blocked", label: "Blocked", type: "boolean", filterable: true },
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

const defaultValue: FilterState = {
	search: "",
	where: {
		and: [
			{ field: "status", operator: "isAnyOf", value: ["open", "doing"] },
			{
				or: [
					{ field: "estimate", operator: "greaterThan", value: 4 },
					{ field: "blocked", operator: "isTrue" },
				],
			},
		],
	},
};

function Issues() {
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
		<FilterScope fields={fields} defaultValue={defaultValue}>
			<Stack>
				<AdvancedFilterBuilder />
				<Issues />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
