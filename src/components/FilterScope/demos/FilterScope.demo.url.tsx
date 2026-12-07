import { Stack, Table } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useUrlFilterState } from "../../../nuqs/useUrlFilterState";
import { useFilters } from "../../../shared/filterScope";
import { EnumFilter } from "../../EnumFilter/EnumFilter";
import { FilterScope } from "../FilterScope";

const code = `
import { Stack, Table } from "@mantine/core";
import { EnumFilter, FilterScope, useFilters, useUrlFilterState } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";

const statuses = [
  { value: "open", label: "Open" },
  { value: "doing", label: "Doing" },
  { value: "done", label: "Done" },
];

const fields: FieldDefinition[] = [{ name: "status", label: "Status", type: "enum", options: statuses, filterable: true }];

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
        body: issues
          .filter((issue) => matchFilters(issue, where))
          .map((issue) => [issue.title, statuses.find((status) => status.value === issue.status)?.label]),
      }}
    />
  );
}

function Demo() {
  const urlState = useUrlFilterState("issues");

  return (
    <FilterScope fields={fields} {...urlState}>
      <Stack>
        <EnumFilter field="status" label="Status" options={statuses} />
        <IssueTable />
      </Stack>
    </FilterScope>
  );
}
`;

const statuses = [
	{ value: "open", label: "Open" },
	{ value: "doing", label: "Doing" },
	{ value: "done", label: "Done" },
];

const fields: FieldDefinition[] = [
	{ name: "status", label: "Status", type: "enum", options: statuses, filterable: true },
];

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
				body: issues
					.filter((issue) => matchFilters(issue, where))
					.map((issue) => [issue.title, statuses.find((status) => status.value === issue.status)?.label]),
			}}
		/>
	);
}

function Demo() {
	const urlState = useUrlFilterState("issues");

	return (
		<FilterScope fields={fields} {...urlState}>
			<Stack>
				<EnumFilter field="status" label="Status" options={statuses} />
				<IssueTable />
			</Stack>
		</FilterScope>
	);
}

export const url: MantineDemo = { type: "code", component: Demo, code };
