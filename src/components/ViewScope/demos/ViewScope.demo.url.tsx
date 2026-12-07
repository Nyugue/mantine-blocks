import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DataTable } from "mantine-datatable";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useFieldColumns } from "../../../datatable/useFieldColumns";
import { useFilters } from "../../../shared/filterScope";
import { useView } from "../../../shared/viewState";
import { FilterBar } from "../../FilterBar/FilterBar";
import { ViewScope } from "../ViewScope";

const code = `
import { Stack } from "@mantine/core";
import { FilterBar, useFieldColumns, useFilters, useView, ViewScope } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";
import { DataTable } from "mantine-datatable";

const fields: FieldDefinition[] = [
  { name: "title", label: "Title", type: "text", sortable: true, filterable: true },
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

function Tasks() {
  const { table } = useView();
  const { search, where } = useFilters();
  const direction = table.sort?.direction === "desc" ? -1 : 1;
  const matching = tasks
    .filter((task) => task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where))
    .sort((first, second) => first.title.localeCompare(second.title) * direction);
  const records = matching.slice((table.page - 1) * table.pageSize, table.page * table.pageSize);

  const dataTable = useFieldColumns<Task>(["title", "status"]);

  return (
    <Stack>
      <FilterBar />
      <DataTable withTableBorder records={records} totalRecords={matching.length} {...dataTable} />
    </Stack>
  );
}

function Demo() {
  return (
    <ViewScope urlKey="tasks" fields={fields} defaultValue={{ sort: { field: "title", direction: "asc" }, pageSize: 3 }}>
      <Tasks />
    </ViewScope>
  );
}
`;

const fields: FieldDefinition[] = [
	{ name: "title", label: "Title", type: "text", sortable: true, filterable: true },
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

function Tasks() {
	const { table } = useView();
	const { search, where } = useFilters();
	const direction = table.sort?.direction === "desc" ? -1 : 1;
	const matching = tasks
		.filter((task) => task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where))
		.sort((first, second) => first.title.localeCompare(second.title) * direction);
	const records = matching.slice((table.page - 1) * table.pageSize, table.page * table.pageSize);

	const dataTable = useFieldColumns<Task>(["title", "status"]);

	return (
		<Stack>
			<FilterBar />
			<DataTable withTableBorder records={records} totalRecords={matching.length} {...dataTable} />
		</Stack>
	);
}

function Demo() {
	return (
		<ViewScope
			urlKey="tasks"
			fields={fields}
			defaultValue={{ sort: { field: "title", direction: "asc" }, pageSize: 3 }}
		>
			<Tasks />
		</ViewScope>
	);
}

export const url: MantineDemo = { type: "code", component: Demo, code };
