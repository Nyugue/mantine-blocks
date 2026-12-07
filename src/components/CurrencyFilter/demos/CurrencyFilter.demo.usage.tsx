import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { CurrencyFilter } from "../CurrencyFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, CurrencyFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const accounts = [
  { id: 1, name: "Acme", currency: "EUR" },
  { id: 2, name: "Globex", currency: "USD" },
  { id: 3, name: "Initech", currency: "GBP" },
  { id: 4, name: "Umbrella", currency: "EUR" },
];

function Matches() {
  const { where } = useFilters();
  const names = accounts.filter((record) => matchFilters(record, where)).map((record) => record.name);

  return <Text size="sm">{names.join(", ") || "No account"}</Text>;
}

function Demo() {
  return (
    <FilterScope fields={[]}>
      <Stack>
        <Group align="flex-end">
          <CurrencyFilter field="currency" label="Currency" />
          <CurrencyFilter field="currency" label="Currency" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const accounts = [
	{ id: 1, name: "Acme", currency: "EUR" },
	{ id: 2, name: "Globex", currency: "USD" },
	{ id: 3, name: "Initech", currency: "GBP" },
	{ id: 4, name: "Umbrella", currency: "EUR" },
];

function Matches() {
	const { where } = useFilters();
	const names = accounts.filter((record) => matchFilters(record, where)).map((record) => record.name);

	return <Text size="sm">{names.join(", ") || "No account"}</Text>;
}

function Demo() {
	return (
		<FilterScope fields={[]}>
			<Stack>
				<Group align="flex-end">
					<CurrencyFilter field="currency" label="Currency" />
					<CurrencyFilter field="currency" label="Currency" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
