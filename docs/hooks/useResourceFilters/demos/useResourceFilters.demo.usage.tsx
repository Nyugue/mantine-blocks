import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { Refine } from "@refinedev/core";
import { FilterBar, FilterScope, useFilters } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";
import { useResourceFilters } from "mantine-blocks/refine";
import { dataProvider, resources, teamOptions } from "../../../refine/demoBackend";

const fields: FieldDefinition[] = [{ name: "team", label: "Team", type: "enum", options: teamOptions }];

const code = `
import { Code, Stack } from "@mantine/core";
import { Refine } from "@refinedev/core";
import { FilterBar, FilterScope, useFilters } from "mantine-blocks";
import { useResourceFilters } from "mantine-blocks/refine";

const resources = [{ name: "staff", meta: { title: "name", search: ["name", "email"] } }];

const fields = [
  {
    name: "team",
    label: "Team",
    type: "enum",
    options: ["Sales", "Support", "Finance", "Engineering"].map((team) => ({ value: team, label: team })),
  },
];

function StaffFilters() {
  const filtersOf = useResourceFilters({ resource: "staff" });
  const filters = filtersOf(useFilters());

  return (
    <Stack>
      <FilterBar />
      <Code block>{JSON.stringify(filters, null, 2)}</Code>
    </Stack>
  );
}

function Demo() {
  return (
    <Refine dataProvider={dataProvider} resources={resources}>
      <FilterScope fields={fields} defaultValue={{ search: "ada", where: { field: "team", operator: "isAnyOf", value: ["Sales"] } }}>
        <StaffFilters />
      </FilterScope>
    </Refine>
  );
}
`;

function StaffFilters() {
	const filtersOf = useResourceFilters({ resource: "staff" });
	const filters = filtersOf(useFilters());

	return (
		<Stack>
			<FilterBar />
			<Code block>{JSON.stringify(filters, null, 2)}</Code>
		</Stack>
	);
}

function Demo() {
	return (
		<Refine dataProvider={dataProvider} resources={resources} options={{ disableTelemetry: true }}>
			<FilterScope
				fields={fields}
				defaultValue={{ search: "ada", where: { field: "team", operator: "isAnyOf", value: ["Sales"] } }}
			>
				<StaffFilters />
			</FilterScope>
		</Refine>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
