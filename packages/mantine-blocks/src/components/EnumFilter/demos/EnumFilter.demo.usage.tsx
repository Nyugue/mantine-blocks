import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { EnumFilter } from "../EnumFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { EnumFilter, FilterScope, matchFilters, useFilters } from "mantine-blocks";

const statuses = [
  { value: "trialing", label: "Trialing" },
  { value: "active", label: "Active" },
  { value: "canceled", label: "Canceled" },
];

const customers = [
  { id: 1, name: "Acme", status: "active" },
  { id: 2, name: "Globex", status: "trialing" },
  { id: 3, name: "Initech", status: "canceled" },
  { id: 4, name: "Umbrella", status: "active" },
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
          <EnumFilter field="status" label="Status" options={statuses} />
          <EnumFilter field="status" label="Status" options={statuses} variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const statuses = [
	{ value: "trialing", label: "Trialing" },
	{ value: "active", label: "Active" },
	{ value: "canceled", label: "Canceled" },
];

const customers = [
	{ id: 1, name: "Acme", status: "active" },
	{ id: 2, name: "Globex", status: "trialing" },
	{ id: 3, name: "Initech", status: "canceled" },
	{ id: 4, name: "Umbrella", status: "active" },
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
					<EnumFilter field="status" label="Status" options={statuses} />
					<EnumFilter field="status" label="Status" options={statuses} variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
