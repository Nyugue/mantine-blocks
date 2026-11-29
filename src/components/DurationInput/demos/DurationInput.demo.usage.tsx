import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { DurationInput } from "../DurationInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { DurationInput } from "mantine-blocks";

function Demo() {
  const [minutes, setMinutes] = useState<number | null>(120);

  return (
    <Stack>
      <DurationInput label="Send a reminder after" value={minutes} onChange={setMinutes} />
      <Code>{JSON.stringify({ minutes })}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [minutes, setMinutes] = useState<number | null>(120);

	return (
		<Stack>
			<DurationInput label="Send a reminder after" value={minutes} onChange={setMinutes} />
			<Code>{JSON.stringify({ minutes })}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
