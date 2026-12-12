import { Code, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { DateRange } from "../../../core/dateRange";
import { DateRangePicker } from "../DateRangePicker";

const code = `
import { Code, Stack } from "@mantine/core";
import { useState } from "react";
import { type DateRange, DateRangePicker } from "mantine-blocks";

function Demo() {
  const [range, setRange] = useState<DateRange | null>({ last: 30, unit: "day" });

  return (
    <Stack>
      <DateRangePicker value={range} onChange={setRange} />
      <Code>{JSON.stringify(range)}</Code>
    </Stack>
  );
}
`;

function Demo() {
	const [range, setRange] = useState<DateRange | null>({ last: 30, unit: "day" });

	return (
		<Stack>
			<DateRangePicker value={range} onChange={setRange} />
			<Code>{JSON.stringify(range)}</Code>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 760 };
