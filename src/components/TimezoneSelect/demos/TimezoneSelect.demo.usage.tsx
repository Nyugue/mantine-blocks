import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { TimezoneSelect } from "../TimezoneSelect";

const code = `
import { useState } from "react";
import { TimezoneSelect } from "mantine-blocks";

function Demo() {
  const [timeZone, setTimeZone] = useState<string | null>("Europe/Paris");

  return (
    <TimezoneSelect
      label="Time zone"
      value={timeZone}
      onChange={setTimeZone}
      pinned={["Europe/Paris", "Europe/London", "America/New_York"]}
    />
  );
}
`;

function Demo() {
	const [timeZone, setTimeZone] = useState<string | null>("Europe/Paris");

	return (
		<TimezoneSelect
			label="Time zone"
			value={timeZone}
			onChange={setTimeZone}
			pinned={["Europe/Paris", "Europe/London", "America/New_York"]}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
