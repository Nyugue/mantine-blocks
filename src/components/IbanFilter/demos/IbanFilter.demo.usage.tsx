import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { IbanFilter } from "../IbanFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, IbanFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const payees = [
  { id: 1, name: "Acme", iban: "FR7630006000011234567890189" },
  { id: 2, name: "Globex", iban: "DE89370400440532013000" },
  { id: 3, name: "Initech", iban: "GB82WEST12345698765432" },
];

function Matches() {
  const { where } = useFilters();
  const names = payees.filter((record) => matchFilters(record, where)).map((record) => record.name);

  return <Text size="sm">{names.join(", ") || "No payee"}</Text>;
}

function Demo() {
  return (
    <FilterScope fields={[]}>
      <Stack>
        <Group align="flex-end">
          <IbanFilter field="iban" label="IBAN" />
          <IbanFilter field="iban" label="IBAN" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const payees = [
	{ id: 1, name: "Acme", iban: "FR7630006000011234567890189" },
	{ id: 2, name: "Globex", iban: "DE89370400440532013000" },
	{ id: 3, name: "Initech", iban: "GB82WEST12345698765432" },
];

function Matches() {
	const { where } = useFilters();
	const names = payees.filter((record) => matchFilters(record, where)).map((record) => record.name);

	return <Text size="sm">{names.join(", ") || "No payee"}</Text>;
}

function Demo() {
	return (
		<FilterScope fields={[]}>
			<Stack>
				<Group align="flex-end">
					<IbanFilter field="iban" label="IBAN" />
					<IbanFilter field="iban" label="IBAN" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
