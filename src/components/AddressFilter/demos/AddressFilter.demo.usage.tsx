import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { AddressFilter } from "../AddressFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, AddressFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const customers = [
  { id: 1, name: "Acme", address: { line1: "18 rue des Lilas", line2: "", postalCode: "75019", city: "Paris", country: "FR" } },
  { id: 2, name: "Globex", address: { line1: "4 Hafenstraße", line2: "", postalCode: "20457", city: "Hamburg", country: "DE" } },
  { id: 3, name: "Initech", address: { line1: "9 avenue Foch", line2: "", postalCode: "69006", city: "Lyon", country: "FR" } },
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
          <AddressFilter field="address" label="Address" />
          <AddressFilter field="address" label="Address" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const customers = [
	{
		id: 1,
		name: "Acme",
		address: { line1: "18 rue des Lilas", line2: "", postalCode: "75019", city: "Paris", country: "FR" },
	},
	{
		id: 2,
		name: "Globex",
		address: { line1: "4 Hafenstraße", line2: "", postalCode: "20457", city: "Hamburg", country: "DE" },
	},
	{
		id: 3,
		name: "Initech",
		address: { line1: "9 avenue Foch", line2: "", postalCode: "69006", city: "Lyon", country: "FR" },
	},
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
					<AddressFilter field="address" label="Address" />
					<AddressFilter field="address" label="Address" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
