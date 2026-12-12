import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { BooleanFilter } from "../BooleanFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { BooleanFilter, FilterScope, matchFilters, useFilters } from "mantine-blocks";

const customers = [
  { id: 1, name: "Acme", blocked: true },
  { id: 2, name: "Globex", blocked: false },
  { id: 3, name: "Initech", blocked: false },
  { id: 4, name: "Umbrella", blocked: true },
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
          <BooleanFilter field="blocked" label="Blocked" />
          <BooleanFilter field="blocked" label="Blocked" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const customers = [
	{ id: 1, name: "Acme", blocked: true },
	{ id: 2, name: "Globex", blocked: false },
	{ id: 3, name: "Initech", blocked: false },
	{ id: 4, name: "Umbrella", blocked: true },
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
					<BooleanFilter field="blocked" label="Blocked" />
					<BooleanFilter field="blocked" label="Blocked" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
