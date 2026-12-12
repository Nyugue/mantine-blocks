import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

const code = `
import { Code, Stack } from "@mantine/core";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

const channels = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push" },
];

function Demo() {
  const [value, setValue] = useState<unknown>(["email", "sms"]);

  return (
    <Stack>
      <FieldInput type="multienum" label="Channels" options={channels} value={value} onChange={setValue} />
      <Code>{JSON.stringify(value)}</Code>
    </Stack>
  );
}
`;

const channels = [
	{ value: "email", label: "Email" },
	{ value: "sms", label: "SMS" },
	{ value: "push", label: "Push" },
];

function Demo() {
	const [value, setValue] = useState<unknown>(["email", "sms"]);

	return (
		<Stack>
			<FieldInput type="multienum" label="Channels" options={channels} value={value} onChange={setValue} />
			<Code>{JSON.stringify(value)}</Code>
		</Stack>
	);
}

export const input: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
