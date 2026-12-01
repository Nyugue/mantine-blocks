import { BarChart } from "@mantine/charts";
import { SegmentedControl, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { ChartCard } from "../ChartCard";

const code = `
import { BarChart } from "@mantine/charts";
import { SegmentedControl, Stack } from "@mantine/core";
import { useState } from "react";
import { ChartCard } from "mantine-blocks";

const signups = [
  { week: "Nov 2", count: 12 },
  { week: "Nov 9", count: 18 },
  { week: "Nov 16", count: 9 },
  { week: "Nov 23", count: 21 },
  { week: "Nov 30", count: 16 },
];

const states = [
  { value: "loaded", label: "Loaded" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
];

function Demo() {
  const [state, setState] = useState("loaded");

  return (
    <Stack>
      <SegmentedControl data={states} value={state} onChange={setState} />

      <ChartCard
        title="Signups"
        description="Per week"
        chartHeight={200}
        loading={state === "loading"}
        empty={state === "empty"}
        error={state === "error" ? { message: "The server didn't answer." } : null}
        onRetry={() => setState("loaded")}
        ignored={["region"]}
      >
        <BarChart h={200} data={signups} dataKey="week" series={[{ name: "count", label: "Signups", color: "info" }]} />
      </ChartCard>
    </Stack>
  );
}
`;

const signups = [
	{ week: "Nov 2", count: 12 },
	{ week: "Nov 9", count: 18 },
	{ week: "Nov 16", count: 9 },
	{ week: "Nov 23", count: 21 },
	{ week: "Nov 30", count: 16 },
];

const states = [
	{ value: "loaded", label: "Loaded" },
	{ value: "loading", label: "Loading" },
	{ value: "empty", label: "Empty" },
	{ value: "error", label: "Error" },
];

function Demo() {
	const [state, setState] = useState("loaded");

	return (
		<Stack>
			<SegmentedControl data={states} value={state} onChange={setState} />

			<ChartCard
				title="Signups"
				description="Per week"
				chartHeight={200}
				loading={state === "loading"}
				empty={state === "empty"}
				error={state === "error" ? { message: "The server didn't answer." } : null}
				onRetry={() => setState("loaded")}
				ignored={["region"]}
			>
				<BarChart h={200} data={signups} dataKey="week" series={[{ name: "count", label: "Signups", color: "info" }]} />
			</ChartCard>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 560 };
