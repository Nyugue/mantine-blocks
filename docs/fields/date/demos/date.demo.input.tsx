import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

const code = `
import { Code, Stack } from "@mantine/core";
import { FieldInput } from "mantine-blocks";
import { useState } from "react";

function Demo() {
  const [due, setDue] = useState<unknown>("2026-12-05");
  const [created, setCreated] = useState<unknown>("2026-12-05T09:30:00Z");

  return (
    <Stack>
      <FieldInput type="date" label="Due" value={due} onChange={setDue} />
      <FieldInput type="datetime" label="Created" value={created} onChange={setCreated} />
      <Code>{JSON.stringify({ due, created })}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [due, setDue] = useState<unknown>("2026-12-05");
	const [created, setCreated] = useState<unknown>("2026-12-05T09:30:00Z");

	return (
		<Stack>
			<FieldInput type="date" label="Due" value={due} onChange={setDue} />
			<FieldInput type="datetime" label="Created" value={created} onChange={setCreated} />
			<Code>{JSON.stringify({ due, created })}</Code>
		</Stack>
	);
}

export const input: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
