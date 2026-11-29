import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { DateRange } from "../../../core/dateRange";
import { DateRangeInput } from "../DateRangeInput";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { DateRangeInput } from "mantine-blocks/dates";
import type { DateRange } from "mantine-blocks/core";

function Demo() {
  const [range, setRange] = useState<DateRange | null>({ current: "month" });

  return (
    <Stack>
      <DateRangeInput label="Created" placeholder="Any date" clearable value={range} onChange={setRange} />
      <Code>{JSON.stringify(range)}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [range, setRange] = useState<DateRange | null>({ current: "month" });

	return (
		<Stack>
			<DateRangeInput label="Created" placeholder="Any date" clearable value={range} onChange={setRange} />
			<Code>{JSON.stringify(range)}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 360 };
