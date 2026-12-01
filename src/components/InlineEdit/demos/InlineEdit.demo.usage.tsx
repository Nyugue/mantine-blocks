import { Checkbox, Stack, Table, Title } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { FieldDefinition } from "../../../core/filters";
import { InlineEdit } from "../InlineEdit";

const code = `
import { Checkbox, Stack, Table, Title } from "@mantine/core";
import { useState } from "react";
import { InlineEdit } from "mantine-blocks";
import type { FieldDefinition } from "mantine-blocks/core";

const fields = {
  title: { name: "title", label: "Title", type: "text" },
  status: {
    name: "status",
    label: "Status",
    type: "enum",
    options: [
      { value: "open", label: "Open" },
      { value: "doing", label: "Doing" },
      { value: "done", label: "Done" },
    ],
  },
  estimate: { name: "estimate", label: "Estimate", type: "number" },
  budget: { name: "budget", label: "Budget", type: "money", currency: "EUR" },
  assignee: {
    name: "assignee",
    label: "Assignee",
    type: "relation",
    options: [
      { value: "usr_1", label: "Ada Moreau" },
      { value: "usr_2", label: "Bruno Silva" },
    ],
  },
} satisfies Record<string, FieldDefinition>;

const saved = { title: "Login fails on Safari", status: "open", estimate: 3, budget: 120000, assignee: "usr_1" };

type Issue = typeof saved;

function Demo() {
  const [issue, setIssue] = useState(saved);
  const [failing, setFailing] = useState(false);

  const update = (patch: Partial<Issue>) =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => {
        if (failing) return reject(new Error("The server didn't answer. Try again."));
        setIssue((current) => ({ ...current, ...patch }));
        resolve();
      }, 600),
    );

  return (
    <Stack>
      <Checkbox label="Make saves fail" checked={failing} onChange={(event) => setFailing(event.currentTarget.checked)} />

      <InlineEdit field={fields.title} value={issue.title} onSave={(title) => update({ title })}>
        <Title order={3}>{issue.title}</Title>
      </InlineEdit>

      <Table variant="vertical" layout="fixed" withTableBorder>
        <Table.Tbody>
          {(["status", "estimate", "budget", "assignee"] as const).map((name) => (
            <Table.Tr key={name}>
              <Table.Th w={120}>{fields[name].label}</Table.Th>
              <Table.Td>
                <InlineEdit field={fields[name]} value={issue[name]} onSave={(value) => update({ [name]: value })} />
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
`;

const fields = {
	title: { name: "title", label: "Title", type: "text" },
	status: {
		name: "status",
		label: "Status",
		type: "enum",
		options: [
			{ value: "open", label: "Open" },
			{ value: "doing", label: "Doing" },
			{ value: "done", label: "Done" },
		],
	},
	estimate: { name: "estimate", label: "Estimate", type: "number" },
	budget: { name: "budget", label: "Budget", type: "money", currency: "EUR" },
	assignee: {
		name: "assignee",
		label: "Assignee",
		type: "relation",
		options: [
			{ value: "usr_1", label: "Ada Moreau" },
			{ value: "usr_2", label: "Bruno Silva" },
		],
	},
} satisfies Record<string, FieldDefinition>;

const saved = { title: "Login fails on Safari", status: "open", estimate: 3, budget: 120000, assignee: "usr_1" };

type Issue = typeof saved;

function Demo() {
	const [issue, setIssue] = useState(saved);
	const [failing, setFailing] = useState(false);

	const update = (patch: Partial<Issue>) =>
		new Promise<void>((resolve, reject) =>
			setTimeout(() => {
				if (failing) return reject(new Error("The server didn't answer. Try again."));
				setIssue((current) => ({ ...current, ...patch }));
				resolve();
			}, 600),
		);

	return (
		<Stack>
			<Checkbox
				label="Make saves fail"
				checked={failing}
				onChange={(event) => setFailing(event.currentTarget.checked)}
			/>

			<InlineEdit field={fields.title} value={issue.title} onSave={(title) => update({ title })}>
				<Title order={3}>{issue.title}</Title>
			</InlineEdit>

			<Table variant="vertical" layout="fixed" withTableBorder>
				<Table.Tbody>
					{(["status", "estimate", "budget", "assignee"] as const).map((name) => (
						<Table.Tr key={name}>
							<Table.Th w={120}>{fields[name].label}</Table.Th>
							<Table.Td>
								<InlineEdit field={fields[name]} value={issue[name]} onSave={(value) => update({ [name]: value })} />
							</Table.Td>
						</Table.Tr>
					))}
				</Table.Tbody>
			</Table>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
