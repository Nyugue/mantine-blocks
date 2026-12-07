import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { SiretFilter } from "../SiretFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, SiretFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const sites = [
  { id: 1, name: "Acme Paris", siret: "73282932000074" },
  { id: 2, name: "Globex Lyon", siret: "55210055400013" },
  { id: 3, name: "Initech Lille", siret: "44306184100047" },
];

function Matches() {
  const { where } = useFilters();
  const names = sites.filter((record) => matchFilters(record, where)).map((record) => record.name);

  return <Text size="sm">{names.join(", ") || "No site"}</Text>;
}

function Demo() {
  return (
    <FilterScope fields={[]}>
      <Stack>
        <Group align="flex-end">
          <SiretFilter field="siret" label="SIRET" />
          <SiretFilter field="siret" label="SIRET" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const sites = [
	{ id: 1, name: "Acme Paris", siret: "73282932000074" },
	{ id: 2, name: "Globex Lyon", siret: "55210055400013" },
	{ id: 3, name: "Initech Lille", siret: "44306184100047" },
];

function Matches() {
	const { where } = useFilters();
	const names = sites.filter((record) => matchFilters(record, where)).map((record) => record.name);

	return <Text size="sm">{names.join(", ") || "No site"}</Text>;
}

function Demo() {
	return (
		<FilterScope fields={[]}>
			<Stack>
				<Group align="flex-end">
					<SiretFilter field="siret" label="SIRET" />
					<SiretFilter field="siret" label="SIRET" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
