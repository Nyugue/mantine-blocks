import { Group, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { matchFilters } from "../../../core/filters";
import { useFilters } from "../../../shared/filterScope";
import { FilterScope } from "../../FilterScope/FilterScope";
import { DurationFilter } from "../DurationFilter";

const code = `
import { Group, Stack, Text } from "@mantine/core";
import { FilterScope, DurationFilter, useFilters } from "mantine-blocks";
import { matchFilters } from "mantine-blocks/core";

const tasks = [
  { id: 1, name: "Fix the login", estimate: 90 },
  { id: 2, name: "Write the docs", estimate: 480 },
  { id: 3, name: "Review the PR", estimate: 30 },
  { id: 4, name: "Plan the sprint", estimate: 120 },
];

function Matches() {
  const { where } = useFilters();
  const names = tasks.filter((record) => matchFilters(record, where)).map((record) => record.name);

  return <Text size="sm">{names.join(", ") || "No task"}</Text>;
}

function Demo() {
  return (
    <FilterScope fields={[]}>
      <Stack>
        <Group align="flex-end">
          <DurationFilter field="estimate" label="Estimate" />
          <DurationFilter field="estimate" label="Estimate" variant="chip" />
        </Group>
        <Matches />
      </Stack>
    </FilterScope>
  );
}
`;

const tasks = [
	{ id: 1, name: "Fix the login", estimate: 90 },
	{ id: 2, name: "Write the docs", estimate: 480 },
	{ id: 3, name: "Review the PR", estimate: 30 },
	{ id: 4, name: "Plan the sprint", estimate: 120 },
];

function Matches() {
	const { where } = useFilters();
	const names = tasks.filter((record) => matchFilters(record, where)).map((record) => record.name);

	return <Text size="sm">{names.join(", ") || "No task"}</Text>;
}

function Demo() {
	return (
		<FilterScope fields={[]}>
			<Stack>
				<Group align="flex-end">
					<DurationFilter field="estimate" label="Estimate" />
					<DurationFilter field="estimate" label="Estimate" variant="chip" />
				</Group>
				<Matches />
			</Stack>
		</FilterScope>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
