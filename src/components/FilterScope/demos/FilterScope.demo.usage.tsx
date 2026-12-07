import { SegmentedControl, Stack, Table } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../FilterScope";

const code = `
import { SegmentedControl, Stack, Table } from "@mantine/core";
import { useState } from "react";
import { FilterScope, useFilters } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";

const fields: FieldDefinition[] = [{ name: "status", label: "Status", type: "enum", filterable: true }];

const issues = [
  { id: 1, title: "Login fails on Safari", status: "open" },
  { id: 2, title: "Export times out", status: "doing" },
  { id: 3, title: "Typo on the pricing page", status: "done" },
  { id: 4, title: "Invoice PDF is blank", status: "open" },
];

function IssueTable() {
  const { where } = useFilters();

  return (
    <Table
      data={{
        head: ["Title", "Status"],
        body: issues.filter((issue) => matchFilters(issue, where)).map((issue) => [issue.title, issue.status]),
      }}
    />
  );
}

function Demo() {
  const [status, setStatus] = useState("open");

  return (
    <FilterScope
      fields={fields}
      value={{ search: "", where: { field: "status", operator: "isAnyOf", value: [status] } }}
    >
      <Stack>
        <SegmentedControl data={["open", "doing", "done"]} value={status} onChange={setStatus} />
        <IssueTable />
      </Stack>
    </FilterScope>
  );
}
`;

const fields: FieldDefinition[] = [{ name: "status", label: "Status", type: "enum", filterable: true }];

const issues = [
	{ id: 1, title: "Login fails on Safari", status: "open" },
	{ id: 2, title: "Export times out", status: "doing" },
	{ id: 3, title: "Typo on the pricing page", status: "done" },
	{ id: 4, title: "Invoice PDF is blank", status: "open" },
];

function IssueTable() {
	const { where } = useFilters();

	return (
		<Table
			data={{
				head: ["Title", "Status"],
				body: issues.filter((issue) => matchFilters(issue, where)).map((issue) => [issue.title, issue.status]),
			}}
		/>
	);
}

function Demo() {
	const [status, setStatus] = useState("open");

	return (
		<FilterScope
			fields={fields}
			value={{ search: "", where: { field: "status", operator: "isAnyOf", value: [status] } }}
		>
			<Stack>
				<SegmentedControl data={["open", "doing", "done"]} value={status} onChange={setStatus} />
				<IssueTable />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 420 };
