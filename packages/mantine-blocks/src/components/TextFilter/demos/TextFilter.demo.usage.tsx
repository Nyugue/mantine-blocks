import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { TextFilter } from "../TextFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, matchFilters, TextFilter, useFilters } from "mantine-blocks";

const customers = [
  { id: 1, name: "Acme" },
  { id: 2, name: "Globex" },
  { id: 3, name: "Initech" },
  { id: 4, name: "Umbrella" },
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
          <TextFilter field="name" label="Name" />
          <TextFilter field="name" label="Name" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const customers = [
	{ id: 1, name: "Acme" },
	{ id: 2, name: "Globex" },
	{ id: 3, name: "Initech" },
	{ id: 4, name: "Umbrella" },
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
					<TextFilter field="name" label="Name" />
					<TextFilter field="name" label="Name" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
