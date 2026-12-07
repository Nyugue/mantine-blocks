import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { TimezoneFilter } from "../TimezoneFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, TimezoneFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const members = [
  { id: 1, name: "Ada Moreau", timeZone: "Europe/Paris" },
  { id: 2, name: "Bruno Silva", timeZone: "America/Sao_Paulo" },
  { id: 3, name: "Chloé Martin", timeZone: "Europe/Paris" },
  { id: 4, name: "Dan Park", timeZone: "Asia/Seoul" },
];

function Matches() {
  const { where } = useFilters();
  const names = members.filter((record) => matchFilters(record, where)).map((record) => record.name);

  return <Text size="sm">{names.join(", ") || "No member"}</Text>;
}

function Demo() {
  return (
    <FilterScope fields={[]}>
      <Stack>
        <Group align="flex-end">
          <TimezoneFilter field="timeZone" label="Time zone" />
          <TimezoneFilter field="timeZone" label="Time zone" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const members = [
	{ id: 1, name: "Ada Moreau", timeZone: "Europe/Paris" },
	{ id: 2, name: "Bruno Silva", timeZone: "America/Sao_Paulo" },
	{ id: 3, name: "Chloé Martin", timeZone: "Europe/Paris" },
	{ id: 4, name: "Dan Park", timeZone: "Asia/Seoul" },
];

function Matches() {
	const { where } = useFilters();
	const names = members.filter((record) => matchFilters(record, where)).map((record) => record.name);

	return <Text size="sm">{names.join(", ") || "No member"}</Text>;
}

function Demo() {
	return (
		<FilterScope fields={[]}>
			<Stack>
				<Group align="flex-end">
					<TimezoneFilter field="timeZone" label="Time zone" />
					<TimezoneFilter field="timeZone" label="Time zone" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
