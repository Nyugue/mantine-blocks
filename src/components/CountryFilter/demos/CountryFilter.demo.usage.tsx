import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { CountryFilter } from "../CountryFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, CountryFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const customers = [
  { id: 1, name: "Acme", country: "FR" },
  { id: 2, name: "Globex", country: "DE" },
  { id: 3, name: "Initech", country: "US" },
  { id: 4, name: "Umbrella", country: "FR" },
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
          <CountryFilter field="country" label="Country" />
          <CountryFilter field="country" label="Country" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const customers = [
	{ id: 1, name: "Acme", country: "FR" },
	{ id: 2, name: "Globex", country: "DE" },
	{ id: 3, name: "Initech", country: "US" },
	{ id: 4, name: "Umbrella", country: "FR" },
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
					<CountryFilter field="country" label="Country" />
					<CountryFilter field="country" label="Country" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
