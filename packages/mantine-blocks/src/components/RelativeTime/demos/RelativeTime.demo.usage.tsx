import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { RelativeTime } from "../RelativeTime";

const code = `
import { Stack } from "@mantine/core";
import { RelativeTime } from "mantine-blocks";

const minutes = (count: number) => new Date(Date.now() + count * 60_000);

function Demo() {
  return (
    <Stack gap="xs" align="center">
      <RelativeTime value={minutes(-5)} />
      <RelativeTime value={minutes(-3 * 24 * 60)} />
      <RelativeTime value={minutes(2 * 60)} />
      <RelativeTime value={minutes(-40 * 24 * 60)} />
    </Stack>
  );
}
`;

const minutes = (count: number) => new Date(Date.now() + count * 60_000);

function Demo() {
	return (
		<Stack gap="xs" align="center">
			<RelativeTime value={minutes(-5)} />
			<RelativeTime value={minutes(-3 * 24 * 60)} />
			<RelativeTime value={minutes(2 * 60)} />
			<RelativeTime value={minutes(-40 * 24 * 60)} />
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
