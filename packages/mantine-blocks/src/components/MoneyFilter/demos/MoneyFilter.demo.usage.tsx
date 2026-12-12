import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { MoneyFilter } from "../MoneyFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, matchFilters, MoneyFilter, useFilters } from "mantine-blocks";

const customers = [
  { id: 1, name: "Acme", revenue: 120000 },
  { id: 2, name: "Globex", revenue: 450000 },
  { id: 3, name: "Initech", revenue: 15000 },
  { id: 4, name: "Umbrella", revenue: 230000 },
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
          <MoneyFilter field="revenue" label="Revenue" />
          <MoneyFilter field="revenue" label="Revenue" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const customers = [
	{ id: 1, name: "Acme", revenue: 120000 },
	{ id: 2, name: "Globex", revenue: 450000 },
	{ id: 3, name: "Initech", revenue: 15000 },
	{ id: 4, name: "Umbrella", revenue: 230000 },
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
					<MoneyFilter field="revenue" label="Revenue" />
					<MoneyFilter field="revenue" label="Revenue" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
