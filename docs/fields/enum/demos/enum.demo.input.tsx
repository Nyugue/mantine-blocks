import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

const code = `
import { Code, Stack } from "@mantine/core";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

const statuses = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
];

function Demo() {
  const [value, setValue] = useState<unknown>("sent");

  return (
    <Stack>
      <FieldInput type="enum" label="Status" options={statuses} value={value} onChange={setValue} />
      <Code>{JSON.stringify(value)}</Code>
    </Stack>
  );
}
`;

const statuses = [
	{ value: "draft", label: "Draft" },
	{ value: "sent", label: "Sent" },
	{ value: "paid", label: "Paid" },
];

function Demo() {
	const [value, setValue] = useState<unknown>("sent");

	return (
		<Stack>
			<FieldInput type="enum" label="Status" options={statuses} value={value} onChange={setValue} />
			<Code>{JSON.stringify(value)}</Code>
		</Stack>
	);
}

export const input: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
