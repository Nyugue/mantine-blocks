import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { EntityOption } from "../../../shared/entitySearch";
import { EntityMultiSelect } from "../EntityMultiSelect";

const code = `
import { Button, Code, Stack } from "@mantine/core";
import { useForm } from "@mantine/form";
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
  const [submitted, setSubmitted] = useState<string[]>();

  const form = useForm({
    mode: "uncontrolled",
    initialValues: { reviewers: [] as EntityOption[] },
    validate: { reviewers: (value) => (value.length > 0 ? null : "Add at least one reviewer") },
  });

  return (
    <form onSubmit={form.onSubmit((values) => setSubmitted(values.reviewers.map((person) => person.id)))}>
      <Stack>
        <EntityMultiSelect
          label="Reviewers"
          search={searchPeople}
          recents={people}
          key={form.key("reviewers")}
          {...form.getInputProps("reviewers")}
        />
        <Button type="submit">Save</Button>
        {submitted && <Code>{JSON.stringify(submitted)}</Code>}
      </Stack>
    </form>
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
	const [submitted, setSubmitted] = useState<string[]>();

	const form = useForm({
		mode: "uncontrolled",
		initialValues: { reviewers: [] as EntityOption[] },
		validate: { reviewers: (value) => (value.length > 0 ? null : "Add at least one reviewer") },
	});

	return (
		<form onSubmit={form.onSubmit((values) => setSubmitted(values.reviewers.map((person) => person.id)))}>
			<Stack>
				<EntityMultiSelect
					label="Reviewers"
					search={searchPeople}
					recents={people}
					key={form.key("reviewers")}
					{...form.getInputProps("reviewers")}
				/>
				<Button type="submit">Save</Button>
				{submitted && <Code>{JSON.stringify(submitted)}</Code>}
			</Stack>
		</form>
	);
}

export const withForm: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
