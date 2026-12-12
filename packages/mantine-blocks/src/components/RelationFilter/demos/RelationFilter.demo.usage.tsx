import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { RelationFilter } from "../RelationFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, matchFilters, RelationFilter, useFilters } from "mantine-blocks";

const people = [
  { id: "usr_1", name: "Ada Moreau" },
  { id: "usr_2", name: "Bruno Silva" },
  { id: "usr_3", name: "Chloé Martin" },
];

const customers = [
  { id: 1, name: "Acme", owner: "usr_1" },
  { id: 2, name: "Globex", owner: "usr_2" },
  { id: 3, name: "Initech", owner: "usr_1" },
  { id: 4, name: "Umbrella", owner: "usr_3" },
];

function Matches() {
  const { where } = useFilters();
  const names = customers.filter((record) => matchFilters(record, where)).map((record) => record.name);

  return <Text size="sm">{names.join(", ") || "No customer"}</Text>;
}

function Demo() {
  return (
    <FilterScope fields={[]}>
      <Stack>
        <Group align="flex-end">
          <RelationFilter field="owner" label="Owner" options={people} />
          <RelationFilter field="owner" label="Owner" options={people} variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const people = [
	{ id: "usr_1", name: "Ada Moreau" },
	{ id: "usr_2", name: "Bruno Silva" },
	{ id: "usr_3", name: "Chloé Martin" },
];

const customers = [
	{ id: 1, name: "Acme", owner: "usr_1" },
	{ id: 2, name: "Globex", owner: "usr_2" },
	{ id: 3, name: "Initech", owner: "usr_1" },
	{ id: 4, name: "Umbrella", owner: "usr_3" },
];

function Matches() {
	const { where } = useFilters();
	const names = customers.filter((record) => matchFilters(record, where)).map((record) => record.name);

	return <Text size="sm">{names.join(", ") || "No customer"}</Text>;
}

function Demo() {
	return (
		<FilterScope fields={[]}>
			<Stack>
				<Group align="flex-end">
					<RelationFilter field="owner" label="Owner" options={people} />
					<RelationFilter field="owner" label="Owner" options={people} variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
