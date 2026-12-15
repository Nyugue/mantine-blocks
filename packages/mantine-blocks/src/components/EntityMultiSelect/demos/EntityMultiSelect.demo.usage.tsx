import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { EntityOption } from "../../../shared/entitySearch";
import { EntityMultiSelect } from "../EntityMultiSelect";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { EntityMultiSelect, type EntityOption } from "mantine-blocks";

const people: EntityOption[] = [
  { id: "usr_1", name: "Ada Moreau", description: "ada@example.com" },
  { id: "usr_2", name: "Bruno Silva", description: "bruno@example.com" },
  { id: "usr_3", name: "Chloé Martin", description: "chloe@example.com" },
  { id: "usr_4", name: "Dev Patel", description: "dev@example.com" },
  { id: "usr_5", name: "Eva Novak", description: "eva@example.com" },
];

// Stands in for your API
const searchPeople = (query: string) =>
  new Promise<EntityOption[]>((resolve) =>
    setTimeout(() => {
      const text = query.toLowerCase();
      resolve(people.filter((person) => \`\${person.name} \${person.description}\`.toLowerCase().includes(text)));
    }, 300),
  );

function Demo() {
  const [watchers, setWatchers] = useState<EntityOption[]>(people.slice(1, 2));

  return (
    <Stack>
      <EntityMultiSelect
        label="Watchers"
        placeholder="Add people"
        value={watchers}
        onChange={setWatchers}
        search={searchPeople}
        recents={people}
      />
      <Code>{JSON.stringify(watchers.map((person) => person.id))}</Code>
    </Stack>
  );
}
`;

const people: EntityOption[] = [
	{ id: "usr_1", name: "Ada Moreau", description: "ada@example.com" },
	{ id: "usr_2", name: "Bruno Silva", description: "bruno@example.com" },
	{ id: "usr_3", name: "Chloé Martin", description: "chloe@example.com" },
	{ id: "usr_4", name: "Dev Patel", description: "dev@example.com" },
	{ id: "usr_5", name: "Eva Novak", description: "eva@example.com" },
];

// Stands in for your API
const searchPeople = (query: string) =>
	new Promise<EntityOption[]>((resolve) =>
		setTimeout(() => {
			const text = query.toLowerCase();

			resolve(people.filter((person) => `${person.name} ${person.description}`.toLowerCase().includes(text)));
		}, 300),
	);

function Demo() {
	const [watchers, setWatchers] = useState<EntityOption[]>(people.slice(1, 2));

	return (
		<Stack>
			<EntityMultiSelect
				label="Watchers"
				placeholder="Add people"
				value={watchers}
				onChange={setWatchers}
				search={searchPeople}
				recents={people}
			/>
			<Code>{JSON.stringify(watchers.map((person) => person.id))}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
