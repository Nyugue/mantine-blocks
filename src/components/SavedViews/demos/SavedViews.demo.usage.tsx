import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DataTable } from "mantine-datatable";
import { useState } from "react";
import { type FieldDefinition, matchFilters } from "../../../core/filters";
import { useFieldColumns } from "../../../datatable/useFieldColumns";
import { useViewState } from "../../../hooks/useViewState";
import { useFilters } from "../../../shared/filterScope";
import type { ViewControls } from "../../../shared/viewState";
import { ColumnsMenu } from "../../ColumnsMenu/ColumnsMenu";
import { FilterBar } from "../../FilterBar/FilterBar";
import { FilterScope } from "../../FilterScope/FilterScope";
import { type SavedView, SavedViews } from "../SavedViews";

const code = `
import { Stack } from "@mantine/core";
import { ColumnsMenu, FilterBar, FilterScope, type SavedView, SavedViews, useFieldColumns, useFilters, useViewState, type ViewControls } from "mantine-blocks";
import { type FieldDefinition, matchFilters } from "mantine-blocks/core";
import { DataTable } from "mantine-datatable";
import { useState } from "react";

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
  { name: "estimate", label: "Estimate", type: "number", sortable: true, filterable: true },
];

interface Task {
  id: number;
  title: string;
  status: string;
  estimate: number;
}

const tasks: Task[] = [
  { id: 1, title: "Login fails on Safari", status: "open", estimate: 3 },
  { id: 2, title: "Export times out", status: "doing", estimate: 8 },
  { id: 3, title: "Typo on the pricing page", status: "done", estimate: 1 },
  { id: 4, title: "Invoice PDF is blank", status: "open", estimate: 5 },
];

const initialViews: SavedView[] = [
  {
    id: "open",
    name: "Still open",
    state: { search: "", where: { field: "status", operator: "isNoneOf", value: ["done"] }, pageSize: 10 },
  },
  {
    id: "big",
    name: "Big ones",
    state: { search: "", where: { field: "estimate", operator: "greaterThan", value: 4 }, pageSize: 10 },
  },
];

function Tasks({ view }: { view: ViewControls }) {
  const { search, where } = useFilters();
  const records = tasks.filter(
    (task) => task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where),
  );

  const dataTable = useFieldColumns<Task>([{ accessor: "title" }, "status", "estimate"], {
    table: view.table,
    storeColumnsKey: "saved-views-demo",
  });
  const [views, setViews] = useState(initialViews);

  return (
    <Stack>
      <SavedViews
        view={view}
        dataTable={dataTable}
        views={views}
        onSave={({ id = crypto.randomUUID(), name, state }) => {
          setViews((current) => [...current.filter((saved) => saved.id !== id), { id, name, state }]);
          return id;
        }}
        onDelete={(id) => setViews((current) => current.filter((saved) => saved.id !== id))}
      />
      <FilterBar>
        <ColumnsMenu dataTable={dataTable} />
      </FilterBar>
      <DataTable withTableBorder records={records} totalRecords={records.length} {...dataTable} />
    </Stack>
  );
}

function Demo() {
  const view = useViewState();

  return (
    <FilterScope fields={fields} {...view.scope}>
      <Tasks view={view} />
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
	{ name: "estimate", label: "Estimate", type: "number", sortable: true, filterable: true },
];

interface Task {
	id: number;
	title: string;
	status: string;
	estimate: number;
}

const tasks: Task[] = [
	{ id: 1, title: "Login fails on Safari", status: "open", estimate: 3 },
	{ id: 2, title: "Export times out", status: "doing", estimate: 8 },
	{ id: 3, title: "Typo on the pricing page", status: "done", estimate: 1 },
	{ id: 4, title: "Invoice PDF is blank", status: "open", estimate: 5 },
];

const initialViews: SavedView[] = [
	{
		id: "open",
		name: "Still open",
		state: { search: "", where: { field: "status", operator: "isNoneOf", value: ["done"] }, pageSize: 10 },
	},
	{
		id: "big",
		name: "Big ones",
		state: { search: "", where: { field: "estimate", operator: "greaterThan", value: 4 }, pageSize: 10 },
	},
];

function Tasks({ view }: { view: ViewControls }) {
	const { search, where } = useFilters();
	const records = tasks.filter(
		(task) => task.title.toLowerCase().includes(search.toLowerCase()) && matchFilters(task, where),
	);

	const dataTable = useFieldColumns<Task>([{ accessor: "title" }, "status", "estimate"], {
		table: view.table,
		storeColumnsKey: "saved-views-demo",
	});
	const [views, setViews] = useState(initialViews);

	return (
		<Stack>
			<SavedViews
				view={view}
				dataTable={dataTable}
				views={views}
				onSave={({ id = crypto.randomUUID(), name, state }) => {
					setViews((current) => [...current.filter((saved) => saved.id !== id), { id, name, state }]);
					return id;
				}}
				onDelete={(id) => setViews((current) => current.filter((saved) => saved.id !== id))}
			/>
			<FilterBar>
				<ColumnsMenu dataTable={dataTable} />
			</FilterBar>
			<DataTable withTableBorder records={records} totalRecords={records.length} {...dataTable} />
		</Stack>
	);
}

function Demo() {
	const view = useViewState();

	return (
		<FilterScope fields={fields} {...view.scope}>
			<Tasks view={view} />
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
