import { Group, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DataTable } from "mantine-datatable";
import type { FieldDefinition } from "../../../core/filters";
import { useFieldColumns } from "../../../datatable/useFieldColumns";
import { useViewState } from "../../../hooks/useViewState";
import type { ViewControls } from "../../../shared/viewState";
import { FilterScope } from "../../FilterScope/FilterScope";
import { ColumnsMenu } from "../ColumnsMenu";

const code = `
import { Group, Stack } from "@mantine/core";
import { ColumnsMenu, FilterScope, useFieldColumns, useViewState, type ViewControls } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";
import { DataTable } from "mantine-datatable";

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
  { name: "createdAt", label: "Created", type: "date", filterable: true },
];

interface Task {
  id: number;
  title: string;
  status: string;
  estimate: number;
  createdAt: string;
}

const tasks: Task[] = [
  { id: 1, title: "Login fails on Safari", status: "open", estimate: 3, createdAt: "2026-11-27" },
  { id: 2, title: "Export times out", status: "doing", estimate: 8, createdAt: "2026-11-12" },
  { id: 3, title: "Typo on the pricing page", status: "done", estimate: 1, createdAt: "2026-10-03" },
];

function Tasks({ table }: { table: ViewControls["table"] }) {
  const dataTable = useFieldColumns<Task>(
    [{ accessor: "id", title: "ID", toggleable: false, draggable: false }, "title", "status", "estimate", "createdAt"],
    { table, storeColumnsKey: "columns-menu-demo" },
  );

  return (
    <Stack>
      <Group justify="flex-end">
        <ColumnsMenu dataTable={dataTable} />
      </Group>
      <DataTable withTableBorder records={tasks} totalRecords={tasks.length} {...dataTable} />
    </Stack>
  );
}

function Demo() {
  const view = useViewState();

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
	{ name: "createdAt", label: "Created", type: "date", filterable: true },
];

interface Task {
	id: number;
	title: string;
	status: string;
	estimate: number;
	createdAt: string;
}

const tasks: Task[] = [
	{ id: 1, title: "Login fails on Safari", status: "open", estimate: 3, createdAt: "2026-11-27" },
	{ id: 2, title: "Export times out", status: "doing", estimate: 8, createdAt: "2026-11-12" },
	{ id: 3, title: "Typo on the pricing page", status: "done", estimate: 1, createdAt: "2026-10-03" },
];

function Tasks({ table }: { table: ViewControls["table"] }) {
	const dataTable = useFieldColumns<Task>(
		[{ accessor: "id", title: "ID", toggleable: false, draggable: false }, "title", "status", "estimate", "createdAt"],
		{ table, storeColumnsKey: "columns-menu-demo" },
	);

	return (
		<Stack>
			<Group justify="flex-end">
				<ColumnsMenu dataTable={dataTable} />
			</Group>
			<DataTable withTableBorder records={tasks} totalRecords={tasks.length} {...dataTable} />
		</Stack>
	);
}

function Demo() {
	const view = useViewState();

	return (
		<FilterScope fields={fields} {...view.scope}>
			<Tasks table={view.table} />
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
