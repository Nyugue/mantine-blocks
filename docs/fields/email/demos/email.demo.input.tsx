import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

const code = `
import { Code, Stack } from "@mantine/core";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

function Demo() {
  const [value, setValue] = useState<unknown>("billing@acme.example");

  return (
    <Stack>
      <FieldInput type="email" label="Billing email" value={value} onChange={setValue} />
      <Code>{JSON.stringify(value)}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [value, setValue] = useState<unknown>("billing@acme.example");

	return (
		<Stack>
			<FieldInput type="email" label="Billing email" value={value} onChange={setValue} />
			<Code>{JSON.stringify(value)}</Code>
		</Stack>
	);
}

export const input: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
