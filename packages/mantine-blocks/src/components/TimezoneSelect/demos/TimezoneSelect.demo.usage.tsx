import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { TimezoneSelect } from "../TimezoneSelect";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { TimezoneSelect } from "mantine-blocks";

function Demo() {
  const [timeZone, setTimeZone] = useState<string | null>("Europe/Paris");

  return (
    <Stack>
      <TimezoneSelect label="Time zone" value={timeZone} onChange={setTimeZone} pinned={["Europe/Paris", "Europe/London", "America/New_York"]} />
      <Code>{JSON.stringify(timeZone)}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [timeZone, setTimeZone] = useState<string | null>("Europe/Paris");

	return (
		<Stack>
			<TimezoneSelect
				label="Time zone"
				value={timeZone}
				onChange={setTimeZone}
				pinned={["Europe/Paris", "Europe/London", "America/New_York"]}
			/>
			<Code>{JSON.stringify(timeZone)}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
