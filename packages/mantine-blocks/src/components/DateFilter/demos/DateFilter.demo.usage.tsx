import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { DateFilter } from "../DateFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { DateFilter, FilterScope, matchFilters, useFilters } from "mantine-blocks";

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

const customers = [
  { id: 1, name: "Acme", createdAt: daysAgo(3) },
  { id: 2, name: "Globex", createdAt: daysAgo(20) },
  { id: 3, name: "Initech", createdAt: daysAgo(70) },
  { id: 4, name: "Umbrella", createdAt: daysAgo(1) },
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
          <DateFilter field="createdAt" label="Created" />
          <DateFilter field="createdAt" label="Created" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

const customers = [
	{ id: 1, name: "Acme", createdAt: daysAgo(3) },
	{ id: 2, name: "Globex", createdAt: daysAgo(20) },
	{ id: 3, name: "Initech", createdAt: daysAgo(70) },
	{ id: 4, name: "Umbrella", createdAt: daysAgo(1) },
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
					<DateFilter field="createdAt" label="Created" />
					<DateFilter field="createdAt" label="Created" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
