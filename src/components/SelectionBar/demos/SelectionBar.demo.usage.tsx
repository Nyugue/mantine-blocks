import { Button, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DataTable } from "mantine-datatable";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useFieldColumns } from "../../../hooks/useFieldColumns";
import { useRecordSelection } from "../../../hooks/useRecordSelection";
import { useViewState } from "../../../hooks/useViewState";
import { useFilters } from "../../../shared/filterScope";
import type { ViewControls } from "../../../shared/viewState";
import { FilterBar } from "../../FilterBar/FilterBar";
import { FilterScope } from "../../FilterScope/FilterScope";
import { SelectionBar } from "../SelectionBar";

const code = `
import { Button, Stack } from "@mantine/core";
import {
  FilterBar,
  FilterScope,
  SelectionBar,
  useFieldColumns,
  useFilters,
  useRecordSelection,
  useViewState,
  type ViewControls,
} from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";
import { DataTable } from "mantine-datatable";

const fields: FieldDefinition[] = [
  { name: "title", label: "Title", type: "text" },
  {
    name: "status",
    label: "Status",
    type: "enum",
    options: [
      { value: "open", label: "Open" },
      { value: "doing", label: "Doing" },
      { value: "done", label: "Done" },
    ],
  },
];

interface Task {
  id: number;
  title: string;
  status: string;
}

const tasks: Task[] = [
  { id: 1, title: "Login fails on Safari", status: "open" },
  { id: 2, title: "Export times out", status: "doing" },
  { id: 3, title: "Typo on the pricing page", status: "done" },
  { id: 4, title: "Invoice PDF is blank", status: "open" },
  { id: 5, title: "Search ignores accents", status: "open" },
  { id: 6, title: "Dark mode flickers", status: "doing" },
  { id: 7, title: "Avatar upload fails", status: "open" },
];

function Tasks({ table }: { table: ViewControls["table"] }) {
  const { search, where } = useFilters();
  const matching = tasks.filter(
    (task) => task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where),
  );
  const records = matching.slice((table.page - 1) * table.pageSize, table.page * table.pageSize);

  const selection = useRecordSelection({ records, total: matching.length });
  const dataTable = useFieldColumns<Task>(table, ["title", "status"]);

  return (
    <Stack>
      <FilterBar />
      <DataTable
        withTableBorder
        records={records}
        totalRecords={matching.length}
        recordsPerPageOptions={[3, 5]}
        {...dataTable}
        {...selection.props}
      />
      <SelectionBar selection={selection} aria-label="Selected tasks">
        {/* selection.target is { records } or, after "Select all", { matching: { search, where } } */}
        <Button variant="subtle" size="xs" onClick={selection.clear}>
          Archive
        </Button>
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
	{ name: "title", label: "Title", type: "text" },
	{
		name: "status",
		label: "Status",
		type: "enum",
		options: [
			{ value: "open", label: "Open" },
			{ value: "doing", label: "Doing" },
			{ value: "done", label: "Done" },
		],
	},
];

interface Task {
	id: number;
	title: string;
	status: string;
}

const tasks: Task[] = [
	{ id: 1, title: "Login fails on Safari", status: "open" },
	{ id: 2, title: "Export times out", status: "doing" },
	{ id: 3, title: "Typo on the pricing page", status: "done" },
	{ id: 4, title: "Invoice PDF is blank", status: "open" },
	{ id: 5, title: "Search ignores accents", status: "open" },
	{ id: 6, title: "Dark mode flickers", status: "doing" },
	{ id: 7, title: "Avatar upload fails", status: "open" },
];

function Tasks({ table }: { table: ViewControls["table"] }) {
	const { search, where } = useFilters();
	const matching = tasks.filter(
		(task) => task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where),
	);
	const records = matching.slice((table.page - 1) * table.pageSize, table.page * table.pageSize);

	const selection = useRecordSelection({ records, total: matching.length });
	const dataTable = useFieldColumns<Task>(table, ["title", "status"]);

	return (
		<Stack>
			<FilterBar />
			<DataTable
				withTableBorder
				records={records}
				totalRecords={matching.length}
				recordsPerPageOptions={[3, 5]}
				{...dataTable}
				{...selection.props}
			/>
			<SelectionBar selection={selection} aria-label="Selected tasks">
				<Button variant="subtle" size="xs" onClick={selection.clear}>
					Archive
				</Button>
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
