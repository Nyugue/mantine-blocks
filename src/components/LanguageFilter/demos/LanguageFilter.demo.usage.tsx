import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { LanguageFilter } from "../LanguageFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, LanguageFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const members = [
  { id: 1, name: "Ada Moreau", language: "fr" },
  { id: 2, name: "Bruno Silva", language: "pt" },
  { id: 3, name: "Chloé Martin", language: "fr" },
  { id: 4, name: "Dan Park", language: "en" },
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
          <LanguageFilter field="language" label="Language" />
          <LanguageFilter field="language" label="Language" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const members = [
	{ id: 1, name: "Ada Moreau", language: "fr" },
	{ id: 2, name: "Bruno Silva", language: "pt" },
	{ id: 3, name: "Chloé Martin", language: "fr" },
	{ id: 4, name: "Dan Park", language: "en" },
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
					<LanguageFilter field="language" label="Language" />
					<LanguageFilter field="language" label="Language" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
