import { SegmentedControl, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { MetricCard } from "../MetricCard";

const code = `
import { SegmentedControl, Stack } from "@mantine/core";
import { useState } from "react";
import { MetricCard } from "mantine-blocks";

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

      <MetricCard
        label="Signups"
        description="Per week"
        type="bar"
        data={signups}
        dataKey="week"
        series={[{ name: "count" }]}
        chartHeight={200}
        loading={state === "loading"}
        empty={state === "empty"}
        error={state === "error" ? { message: "The server didn't answer." } : null}
        onRetry={() => setState("loaded")}
			/>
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

			<MetricCard
				label="Signups"
				description="Per week"
				type="bar"
				data={signups}
				dataKey="week"
				series={[{ name: "count" }]}
				chartHeight={200}
				loading={state === "loading"}
				empty={state === "empty"}
				error={state === "error" ? { message: "The server didn't answer." } : null}
				onRetry={() => setState("loaded")}
			/>
		</Stack>
	);
}

export const chart: MantineDemo = { type: "code", component: Demo, code, maxWidth: 560 };
