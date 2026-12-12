import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { NumberFilter } from "../NumberFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, matchFilters, NumberFilter, useFilters } from "mantine-blocks";

const customers = [
  { id: 1, name: "Acme", seats: 12 },
  { id: 2, name: "Globex", seats: 40 },
  { id: 3, name: "Initech", seats: 3 },
  { id: 4, name: "Umbrella", seats: 25 },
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
          <NumberFilter field="seats" label="Seats" />
          <NumberFilter field="seats" label="Seats" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const customers = [
	{ id: 1, name: "Acme", seats: 12 },
	{ id: 2, name: "Globex", seats: 40 },
	{ id: 3, name: "Initech", seats: 3 },
	{ id: 4, name: "Umbrella", seats: 25 },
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
					<NumberFilter field="seats" label="Seats" />
					<NumberFilter field="seats" label="Seats" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
