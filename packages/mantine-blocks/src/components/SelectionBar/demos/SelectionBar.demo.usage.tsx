import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconArrowRight, IconTrash } from "@tabler/icons-react";
import { DataTable } from "mantine-datatable";
import { useState } from "react";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useFieldColumns } from "../../../hooks/useFieldColumns";
import { useRecordSelection } from "../../../hooks/useRecordSelection";
import { useViewState } from "../../../hooks/useViewState";
import { type FilterState, useFilters } from "../../../shared/filterScope";
import type { ViewControls } from "../../../shared/viewState";
import { FilterBar } from "../../FilterBar/FilterBar";
import { FilterScope } from "../../FilterScope/FilterScope";
import { SelectionBar } from "../SelectionBar";

const code = `
import { Stack } from "@mantine/core";
import { IconArrowRight, IconTrash } from "@tabler/icons-react";
import {
  type FieldDefinition,
  FilterBar,
  FilterScope,
  type FilterState,
  matchFilters,
  SelectionBar,
  useFieldColumns,
  useFilters,
  useRecordSelection,
  useViewState,
  type ViewControls,
} from "mantine-blocks";
import { DataTable } from "mantine-datatable";
import { useState } from "react";

const statuses = [
  { value: "open", label: "Open" },
  { value: "doing", label: "Doing" },
  { value: "done", label: "Done" },
];

const fields: FieldDefinition[] = [
  { name: "title", label: "Title", type: "text", filterable: true },
  { name: "status", label: "Status", type: "enum", filterable: true, options: statuses },
];

interface Task {
  id: number;
  title: string;
  status: string;
}

const initialTasks: Task[] = [
  { id: 1, title: "Login fails on Safari", status: "open" },
  { id: 2, title: "Export times out", status: "doing" },
  { id: 3, title: "Typo on the pricing page", status: "done" },
  { id: 4, title: "Invoice PDF is blank", status: "open" },
  { id: 5, title: "Search ignores accents", status: "open" },
  { id: 6, title: "Dark mode flickers", status: "doing" },
  { id: 7, title: "Avatar upload fails", status: "open" },
];

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

const matches = (task: Task, { search, where }: FilterState) =>
  task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where);

function Tasks({ table }: { table: ViewControls["table"] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const filters = useFilters();
  const matching = tasks.filter((task) => matches(task, filters));
  const records = matching.slice((table.page - 1) * table.pageSize, table.page * table.pageSize);

  const selection = useRecordSelection({ records, total: matching.length });
  const dataTable = useFieldColumns<Task>(["title", "status"], { table });

  // selection.target is { records } or, after "Select all", { matching: { search, where } }
  const { target } = selection;
  const selected = (task: Task) =>
    "records" in target ? target.records.some(({ id }) => id === task.id) : matches(task, target.matching);

  return (
    <Stack>
      <FilterBar />
      <DataTable withTableBorder records={records} totalRecords={matching.length} {...dataTable} {...selection.props} />
      <SelectionBar
        selection={selection}
        aria-label="Selected tasks"
        actions={[
          {
            label: "Move",
            icon: <IconArrowRight size="1em" aria-hidden />,
            fields: [{ name: "status", label: "Status", type: "enum", options: statuses, required: true }],
            run: async ({ status }) => {
              await wait();
              setTasks((current) => current.map((task) => (selected(task) ? { ...task, status } : task)));
            },
          },
          {
            label: "Delete",
            icon: <IconTrash size="1em" aria-hidden />,
            tone: "danger",
            title: selection.count === 1 ? "Delete 1 task" : \`Delete \${selection.count} tasks\`,
            confirm: "Deleted tasks can't be restored.",
            run: async () => {
              await wait();
              setTasks((current) => current.filter((task) => !selected(task)));
              selection.clear();
            },
          },
        ]}
      />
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

const statuses = [
	{ value: "open", label: "Open" },
	{ value: "doing", label: "Doing" },
	{ value: "done", label: "Done" },
];

const fields: FieldDefinition[] = [
	{ name: "title", label: "Title", type: "text", filterable: true },
	{ name: "status", label: "Status", type: "enum", filterable: true, options: statuses },
];

interface Task {
	id: number;
	title: string;
	status: string;
}

const initialTasks: Task[] = [
	{ id: 1, title: "Login fails on Safari", status: "open" },
	{ id: 2, title: "Export times out", status: "doing" },
	{ id: 3, title: "Typo on the pricing page", status: "done" },
	{ id: 4, title: "Invoice PDF is blank", status: "open" },
	{ id: 5, title: "Search ignores accents", status: "open" },
	{ id: 6, title: "Dark mode flickers", status: "doing" },
	{ id: 7, title: "Avatar upload fails", status: "open" },
];

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

const matches = (task: Task, { search, where }: FilterState) =>
	task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where);

function Tasks({ table }: { table: ViewControls["table"] }) {
	const [tasks, setTasks] = useState(initialTasks);

	const filters = useFilters();
	const dataTable = useFieldColumns<Task>(["title", "status"], { table });
	const matching = tasks.filter((task) => matches(task, filters));
	const records = matching.slice((table.page - 1) * table.pageSize, table.page * table.pageSize);

	const selection = useRecordSelection({ records, total: matching.length });

	const { target } = selection;
	const selected = (task: Task) =>
		"records" in target ? target.records.some(({ id }) => id === task.id) : matches(task, target.matching);

	return (
		<Stack>
			<FilterBar />
			<DataTable withTableBorder records={records} totalRecords={matching.length} {...dataTable} {...selection.props} />
			<SelectionBar
				selection={selection}
				aria-label="Selected tasks"
				actions={[
					{
						label: "Move",
						icon: <IconArrowRight size="1em" aria-hidden />,
						fields: [{ name: "status", label: "Status", type: "enum", options: statuses, required: true }],
						run: async ({ status }) => {
							await wait();
							setTasks((current) => current.map((task) => (selected(task) ? { ...task, status } : task)));
						},
					},
					{
						label: "Delete",
						icon: <IconTrash size="1em" aria-hidden />,
						tone: "danger",
						title: selection.count === 1 ? "Delete 1 task" : `Delete ${selection.count} tasks`,
						confirm: "Deleted tasks can't be restored.",
						run: async () => {
							await wait();
							setTasks((current) => current.filter((task) => !selected(task)));
							selection.clear();
						},
					},
				]}
			/>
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
