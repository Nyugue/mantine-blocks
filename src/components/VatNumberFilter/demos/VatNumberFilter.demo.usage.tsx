import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { VatNumberFilter } from "../VatNumberFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, VatNumberFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const companies = [
  { id: 1, name: "Acme", vatNumber: "FR40303265045" },
  { id: 2, name: "Globex", vatNumber: "DE136695976" },
  { id: 3, name: "Initech", vatNumber: "IE6388047V" },
];

function Matches() {
  const { where } = useFilters();
  const names = companies.filter((record) => matchFilters(record, where)).map((record) => record.name);

  return <Text size="sm">{names.join(", ") || "No company"}</Text>;
}

function Demo() {
  return (
    <FilterScope fields={[]}>
      <Stack>
        <Group align="flex-end">
          <VatNumberFilter field="vatNumber" label="VAT number" />
          <VatNumberFilter field="vatNumber" label="VAT number" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const companies = [
	{ id: 1, name: "Acme", vatNumber: "FR40303265045" },
	{ id: 2, name: "Globex", vatNumber: "DE136695976" },
	{ id: 3, name: "Initech", vatNumber: "IE6388047V" },
];

function Matches() {
	const { where } = useFilters();
	const names = companies.filter((record) => matchFilters(record, where)).map((record) => record.name);

	return <Text size="sm">{names.join(", ") || "No company"}</Text>;
}

function Demo() {
	return (
		<FilterScope fields={[]}>
			<Stack>
				<Group align="flex-end">
					<VatNumberFilter field="vatNumber" label="VAT number" />
					<VatNumberFilter field="vatNumber" label="VAT number" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
