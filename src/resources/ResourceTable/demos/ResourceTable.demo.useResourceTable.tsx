import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DataTable } from "mantine-datatable";
import { teamOptions } from "../../../../docs/resources/demoBackend";
import { FilterBar } from "../../../components/FilterBar/FilterBar";
import { FilterScope } from "../../../components/FilterScope/FilterScope";
import type { FieldDefinition } from "../../../core/filters";
import { useViewState } from "../../../hooks/useViewState";
import type { ViewControls } from "../../../shared/viewState";
import { useResourceTable } from "../../useResourceTable";

const fields: FieldDefinition[] = [
	{ name: "team", label: "Team", type: "enum", options: teamOptions, filterable: true },
];

const code = `
import { Stack } from "@mantine/core";
import { defineResource, FilterBar, FilterScope, useResourceTable, useViewState, type ViewControls } from "mantine-blocks";
import { DataTable } from "mantine-datatable";

const staff = defineResource({
  name: "staff",
  title: "name",
  search: ["name", "email"],
  data: {
    list: ({ where, sort, page, pageSize }) => api.staff.list({ where, sort, page, pageSize }),
    get: (ids) => api.staff.byIds(ids),
  },
});

// Registered once, in <BlocksProvider resources={[staff]}>

const fields = [
  {
    name: "team",
    label: "Team",
    type: "enum",
    filterable: true,
    options: ["Sales", "Support", "Finance", "Engineering"].map((team) => ({ value: team, label: team })),
  },
];

function StaffTable({ table }: { table: ViewControls["table"] }) {
  const records = useResourceTable({ resource: "staff", table });

  return (
    <Stack>
      <FilterBar />
      <DataTable
        withTableBorder
        borderRadius="md"
        minHeight={240}
        columns={[
          { accessor: "name", sortable: true },
          { accessor: "email" },
          { accessor: "team", sortable: true },
        ]}
        {...table.props}
        {...records.props}
      />
    </Stack>
  );
}

function Demo() {
  const view = useViewState({ pageSize: 5, sort: { field: "name", direction: "asc" } });

  return (
    <FilterScope fields={fields} {...view.scope}>
      <StaffTable table={view.table} />
    </FilterScope>
  );
}
`;

function StaffTable({ table }: { table: ViewControls["table"] }) {
	const records = useResourceTable({ resource: "staff", table });

	return (
		<Stack>
			<FilterBar />
			<DataTable
				withTableBorder
				borderRadius="md"
				minHeight={240}
				columns={[{ accessor: "name", sortable: true }, { accessor: "email" }, { accessor: "team", sortable: true }]}
				{...table.props}
				{...records.props}
			/>
		</Stack>
	);
}

function Demo() {
	const view = useViewState({ pageSize: 5, sort: { field: "name", direction: "asc" } });

	return (
		<FilterScope fields={fields} {...view.scope}>
			<StaffTable table={view.table} />
		</FilterScope>
	);
}

export const useResourceTableHook: MantineDemo = { type: "code", component: Demo, code };
