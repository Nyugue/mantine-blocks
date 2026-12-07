import { Button, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DataTable } from "mantine-datatable";
import { useState } from "react";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useFieldColumns } from "../../../datatable/useFieldColumns";
import { useRecordSelection } from "../../../hooks/useRecordSelection";
import { useViewState } from "../../../hooks/useViewState";
import { type FilterState, useFilters } from "../../../shared/filterScope";
import type { ViewControls } from "../../../shared/viewState";
import { FilterBar } from "../../FilterBar/FilterBar";
import { FilterScope } from "../../FilterScope/FilterScope";
import { SelectionBar } from "../../SelectionBar/SelectionBar";
import { BulkEditor } from "../BulkEditor";

const code = `
import { Button, Stack } from "@mantine/core";
import { BulkEditor, FilterBar, FilterScope, type FilterState, SelectionBar, useFieldColumns, useFilters, useRecordSelection, useViewState, type ViewControls } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";
import { DataTable } from "mantine-datatable";
import { useState } from "react";

const fields: FieldDefinition[] = [
  { name: "title", label: "Title", type: "text", filterable: true },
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
  { name: "estimate", label: "Estimate", type: "number", filterable: true },
];

interface Task {
  id: number;
  title: string;
  status: string;
  estimate: number;
}

const initialTasks: Task[] = [
  { id: 1, title: "Login fails on Safari", status: "open", estimate: 3 },
  { id: 2, title: "Export times out", status: "doing", estimate: 8 },
  { id: 3, title: "Typo on the pricing page", status: "done", estimate: 1 },
  { id: 4, title: "Invoice PDF is blank", status: "open", estimate: 5 },
  { id: 5, title: "Search ignores accents", status: "open", estimate: 2 },
];

const matches = (task: Task, { search, where }: FilterState) =>
  task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where);

function Tasks({ table }: { table: ViewControls["table"] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const filters = useFilters();
  const matching = tasks.filter((task) => matches(task, filters));
  const records = matching.slice((table.page - 1) * table.pageSize, table.page * table.pageSize);

  const selection = useRecordSelection({ records, total: matching.length });
  const dataTable = useFieldColumns<Task>(["title", "status", "estimate"], { table });

  return (
    <Stack>
      <FilterBar />
      <DataTable withTableBorder records={records} totalRecords={matching.length} {...dataTable} {...selection.props} />
      <SelectionBar selection={selection}>
        <BulkEditor
          selection={selection}
          fields={["status", "estimate"]}
          recordLabel={(task) => task.title}
          onApply={({ field, value, target }) => {
            const changed = (task: Task) =>
              "records" in target ? target.records.some(({ id }) => id === task.id) : matches(task, target.matching);

            setTasks((current) => current.map((task) => (changed(task) ? { ...task, [field]: value } : task)));
          }}
        >
          <Button variant="subtle" size="xs">
            Edit
          </Button>
        </BulkEditor>
      </SelectionBar>
    </Stack>
  );
}

function Demo() {
  const view = useViewState({ pageSize: 3 });

  return (
    <FilterScope fields={fields} {...view.scope}>
      <Tasks table={view.table} />
    </FilterScope>
  );
}
`;

const fields: FieldDefinition[] = [
	{ name: "title", label: "Title", type: "text", filterable: true },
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
	{ name: "estimate", label: "Estimate", type: "number", filterable: true },
];

interface Task {
	id: number;
	title: string;
	status: string;
	estimate: number;
}

const initialTasks: Task[] = [
	{ id: 1, title: "Login fails on Safari", status: "open", estimate: 3 },
	{ id: 2, title: "Export times out", status: "doing", estimate: 8 },
	{ id: 3, title: "Typo on the pricing page", status: "done", estimate: 1 },
	{ id: 4, title: "Invoice PDF is blank", status: "open", estimate: 5 },
	{ id: 5, title: "Search ignores accents", status: "open", estimate: 2 },
];

const matches = (task: Task, { search, where }: FilterState) =>
	task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where);

function Tasks({ table }: { table: ViewControls["table"] }) {
	const [tasks, setTasks] = useState(initialTasks);
	const filters = useFilters();
	const matching = tasks.filter((task) => matches(task, filters));
	const records = matching.slice((table.page - 1) * table.pageSize, table.page * table.pageSize);

	const selection = useRecordSelection({ records, total: matching.length });
	const dataTable = useFieldColumns<Task>(["title", "status", "estimate"], { table });

	return (
		<Stack>
			<FilterBar />
			<DataTable withTableBorder records={records} totalRecords={matching.length} {...dataTable} {...selection.props} />
			<SelectionBar selection={selection}>
				<BulkEditor
					selection={selection}
					fields={["status", "estimate"]}
					recordLabel={(task) => task.title}
					onApply={({ field, value, target }) => {
						const changed = (task: Task) =>
							"records" in target ? target.records.some(({ id }) => id === task.id) : matches(task, target.matching);

						setTasks((current) => current.map((task) => (changed(task) ? { ...task, [field]: value } : task)));
					}}
				>
					<Button variant="subtle" size="xs">
						Edit
					</Button>
				</BulkEditor>
			</SelectionBar>
		</Stack>
	);
}

function Demo() {
	const view = useViewState({ pageSize: 3 });

	return (
		<FilterScope fields={fields} {...view.scope}>
			<Tasks table={view.table} />
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
