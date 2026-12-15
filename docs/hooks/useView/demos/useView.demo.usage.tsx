import { Button, Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type FieldDefinition, FilterBar, matchFilters, useView, ViewScope, type ViewSort } from "mantine-blocks";
import { DataTable } from "mantine-datatable";

const code = `
import { Button, Group, Stack, Text } from "@mantine/core";
import { type FieldDefinition, FilterBar, matchFilters, useView, ViewScope, type ViewSort } from "mantine-blocks";
import { DataTable } from "mantine-datatable";

interface Workspace {
  id: number;
  name: string;
  plan: string;
  seats: number;
}

const plans = [
  { value: "starter", label: "Starter" },
  { value: "team", label: "Team" },
  { value: "business", label: "Business" },
];

const fields: FieldDefinition[] = [
  { name: "name", label: "Name", type: "text", sortable: true, filterable: true },
  { name: "plan", label: "Plan", type: "enum", options: plans, filterable: true },
  { name: "seats", label: "Seats", type: "number", sortable: true, filterable: true },
];

const workspaces: Workspace[] = [
  { id: 1, name: "Acme Logistics", plan: "business", seats: 48 },
  { id: 2, name: "Orbit Foods", plan: "team", seats: 12 },
  { id: 3, name: "Kestrel Labs", plan: "starter", seats: 3 },
  { id: 4, name: "Harbour & Co", plan: "business", seats: 85 },
  { id: 5, name: "Juniper Studio", plan: "team", seats: 9 },
  { id: 6, name: "Fieldstone Bakery", plan: "starter", seats: 2 },
];

const by =
  ({ field, direction }: ViewSort) =>
  (first: Workspace, second: Workspace) => {
    const [a, b] = [first[field as keyof Workspace], second[field as keyof Workspace]];

    const ascending = direction === "asc" ? 1 : -1;

    if (a < b) {
      return -ascending;
    }

    return a > b ? ascending : 0;
  };

function Workspaces() {
  const { state, table, update, reset } = useView();

  const matching = workspaces.filter(
    (workspace) =>
      workspace.name.toLowerCase().includes(state.search.toLowerCase()) && matchFilters(workspace, state.where),
  );
  const sorted = state.sort ? matching.toSorted(by(state.sort)) : matching;
  const records = sorted.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);

  return (
    <Stack>
      <FilterBar />
      <DataTable
        withTableBorder
        borderRadius="md"
        records={records}
        totalRecords={matching.length}
        columns={[
          { accessor: "name", sortable: true },
          { accessor: "plan", render: ({ plan }) => plans.find((option) => option.value === plan)?.label },
          { accessor: "seats", textAlign: "right", sortable: true },
        ]}
        {...table.props}
      />
      <Group justify="space-between">
        <Text size="sm" c="dimmed">
          Page {state.page}, {state.sort ? \`by \${state.sort.field}, \${state.sort.direction}\` : "unsorted"}
        </Text>
        <Group gap="xs">
          <Button
            variant="default"
            size="xs"
            onClick={() =>
              update({
                where: { field: "plan", operator: "isAnyOf", value: ["business"] },
                sort: { field: "seats", direction: "desc" },
                page: 1,
              })
            }
          >
            Largest business workspaces
          </Button>
          <Button variant="default" size="xs" onClick={reset}>
            Reset
          </Button>
        </Group>
      </Group>
    </Stack>
  );
}

function Demo() {
  return (
    <ViewScope fields={fields} defaultValue={{ sort: { field: "name", direction: "asc" }, pageSize: 4 }}>
      <Workspaces />
    </ViewScope>
  );
}
`;

interface Workspace {
	id: number;
	name: string;
	plan: string;
	seats: number;
}

const plans = [
	{ value: "starter", label: "Starter" },
	{ value: "team", label: "Team" },
	{ value: "business", label: "Business" },
];

const fields: FieldDefinition[] = [
	{ name: "name", label: "Name", type: "text", sortable: true, filterable: true },
	{ name: "plan", label: "Plan", type: "enum", options: plans, filterable: true },
	{ name: "seats", label: "Seats", type: "number", sortable: true, filterable: true },
];

const workspaces: Workspace[] = [
	{ id: 1, name: "Acme Logistics", plan: "business", seats: 48 },
	{ id: 2, name: "Orbit Foods", plan: "team", seats: 12 },
	{ id: 3, name: "Kestrel Labs", plan: "starter", seats: 3 },
	{ id: 4, name: "Harbour & Co", plan: "business", seats: 85 },
	{ id: 5, name: "Juniper Studio", plan: "team", seats: 9 },
	{ id: 6, name: "Fieldstone Bakery", plan: "starter", seats: 2 },
];

const by =
	({ field, direction }: ViewSort) =>
	(first: Workspace, second: Workspace) => {
		const [a, b] = [first[field as keyof Workspace], second[field as keyof Workspace]];

		const ascending = direction === "asc" ? 1 : -1;

		if (a < b) {
			return -ascending;
		}

		return a > b ? ascending : 0;
	};

function Workspaces() {
	const { state, table, update, reset } = useView();

	const matching = workspaces.filter(
		(workspace) =>
			workspace.name.toLowerCase().includes(state.search.toLowerCase()) && matchFilters(workspace, state.where),
	);
	const sorted = state.sort ? matching.toSorted(by(state.sort)) : matching;
	const records = sorted.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);

	return (
		<Stack>
			<FilterBar />
			<DataTable
				withTableBorder
				borderRadius="md"
				records={records}
				totalRecords={matching.length}
				columns={[
					{ accessor: "name", sortable: true },
					{ accessor: "plan", render: ({ plan }) => plans.find((option) => option.value === plan)?.label },
					{ accessor: "seats", textAlign: "right", sortable: true },
				]}
				{...table.props}
			/>
			<Group justify="space-between">
				<Text size="sm" c="dimmed">
					Page {state.page}, {state.sort ? `by ${state.sort.field}, ${state.sort.direction}` : "unsorted"}
				</Text>
				<Group gap="xs">
					<Button
						variant="default"
						size="xs"
						onClick={() =>
							update({
								where: { field: "plan", operator: "isAnyOf", value: ["business"] },
								sort: { field: "seats", direction: "desc" },
								page: 1,
							})
						}
					>
						Largest business workspaces
					</Button>
					<Button variant="default" size="xs" onClick={reset}>
						Reset
					</Button>
				</Group>
			</Group>
		</Stack>
	);
}

function Demo() {
	return (
		<ViewScope fields={fields} defaultValue={{ sort: { field: "name", direction: "asc" }, pageSize: 4 }}>
			<Workspaces />
		</ViewScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
