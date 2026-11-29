import { Group, SegmentedControl, Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { DateText } from "../../DateText/DateText";
import { MoneyText } from "../../MoneyText/MoneyText";
import { Panel } from "../../Panel/Panel";
import { AsyncState } from "../AsyncState";

const code = `
import { Group, SegmentedControl, Stack } from "@mantine/core";
import { useState } from "react";
import { AsyncState, DateText, MoneyText, Panel } from "mantine-blocks";

const payouts = [
  { id: "po_3", arrives: "2026-11-27", amount: 421040 },
  { id: "po_2", arrives: "2026-11-20", amount: 387500 },
  { id: "po_1", arrives: "2026-11-13", amount: 512075 },
];

function Demo() {
  const [state, setState] = useState("content");

  return (
    <Stack>
      <SegmentedControl
        value={state}
        onChange={setState}
        data={[
          { label: "Content", value: "content" },
          { label: "Loading", value: "loading" },
          { label: "Error", value: "error" },
          { label: "Empty", value: "empty" },
          { label: "No match", value: "noMatch" },
        ]}
      />

      <Panel title="Payouts">
        <AsyncState
          loading={state === "loading"}
          error={state === "error" ? { message: "The bank didn't answer in time." } : null}
          onRetry={() => setState("content")}
          empty={state === "empty" || state === "noMatch"}
          onClearFilters={state === "noMatch" ? () => setState("content") : undefined}
          emptyTitle="No payouts yet"
          emptyDescription="Payouts start after the first successful charge."
        >
          <Stack gap="xs">
            {payouts.map((payout) => (
              <Group key={payout.id} justify="space-between">
                <DateText value={payout.arrives} />
                <MoneyText amount={payout.amount} />
              </Group>
            ))}
          </Stack>
        </AsyncState>
      </Panel>
    </Stack>
  );
}
`;

const payouts = [
	{ id: "po_3", arrives: "2026-11-27", amount: 421040 },
	{ id: "po_2", arrives: "2026-11-20", amount: 387500 },
	{ id: "po_1", arrives: "2026-11-13", amount: 512075 },
];

function Demo() {
	const [state, setState] = useState("content");

	return (
		<Stack>
			<SegmentedControl
				value={state}
				onChange={setState}
				data={[
					{ label: "Content", value: "content" },
					{ label: "Loading", value: "loading" },
					{ label: "Error", value: "error" },
					{ label: "Empty", value: "empty" },
					{ label: "No match", value: "noMatch" },
				]}
			/>

			<Panel title="Payouts">
				<AsyncState
					loading={state === "loading"}
					error={state === "error" ? { message: "The bank didn't answer in time." } : null}
					onRetry={() => setState("content")}
					empty={state === "empty" || state === "noMatch"}
					onClearFilters={state === "noMatch" ? () => setState("content") : undefined}
					emptyTitle="No payouts yet"
					emptyDescription="Payouts start after the first successful charge."
				>
					<Stack gap="xs">
						{payouts.map((payout) => (
							<Group key={payout.id} justify="space-between">
								<DateText value={payout.arrives} />
								<MoneyText amount={payout.amount} />
							</Group>
						))}
					</Stack>
				</AsyncState>
			</Panel>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 480 };
