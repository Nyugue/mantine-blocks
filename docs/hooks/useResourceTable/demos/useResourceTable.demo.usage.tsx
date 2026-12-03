import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { Refine } from "@refinedev/core";
import { FilterBar, FilterScope, useViewState, type ViewControls } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";
import { useResourceTable } from "mantine-blocks/refine";
import { DataTable } from "mantine-datatable";
import { dataProvider, resources, teamOptions } from "../../../refine/demoBackend";

const fields: FieldDefinition[] = [{ name: "team", label: "Team", type: "enum", options: teamOptions }];

const code = `
import { Stack } from "@mantine/core";
import { Refine } from "@refinedev/core";
import { FilterBar, FilterScope, useViewState, type ViewControls } from "mantine-blocks";
import { useResourceTable } from "mantine-blocks/refine";
import { DataTable } from "mantine-datatable";

const resources = [{ name: "staff", meta: { title: "name", search: ["name", "email"] } }];

const fields = [
  {
    name: "team",
    label: "Team",
    type: "enum",
    options: ["Sales", "Support", "Finance", "Engineering"].map((team) => ({ value: team, label: team })),
  },
];

function StaffTable({ table }: { table: ViewControls["table"] }) {
  const staff = useResourceTable({ resource: "staff", table });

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
        {...staff.props}
      />
    </Stack>
  );
}

function Demo() {
  const view = useViewState({ pageSize: 5, sort: { field: "name", direction: "asc" } });

  return (
    <Refine dataProvider={dataProvider} resources={resources}>
      <FilterScope fields={fields} {...view.scope}>
        <StaffTable table={view.table} />
      </FilterScope>
    </Refine>
  );
}
`;

function StaffTable({ table }: { table: ViewControls["table"] }) {
	const staff = useResourceTable({ resource: "staff", table });

	return (
		<Stack>
			<FilterBar />
			<DataTable
				withTableBorder
				borderRadius="md"
				minHeight={240}
				columns={[{ accessor: "name", sortable: true }, { accessor: "email" }, { accessor: "team", sortable: true }]}
				{...table.props}
				{...staff.props}
			/>
		</Stack>
	);
}

function Demo() {
	const view = useViewState({ pageSize: 5, sort: { field: "name", direction: "asc" } });

	return (
		<Refine dataProvider={dataProvider} resources={resources} options={{ disableTelemetry: true }}>
			<FilterScope fields={fields} {...view.scope}>
				<StaffTable table={view.table} />
			</FilterScope>
		</Refine>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
