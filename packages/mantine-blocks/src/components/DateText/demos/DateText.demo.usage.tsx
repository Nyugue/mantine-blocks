import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { DateText } from "../DateText";

const code = `
import { Stack } from "@mantine/core";
import { DateText } from "mantine-blocks";

function Demo() {
  return (
    <Stack gap="xs" align="center">
      <DateText value="2026-11-28T09:30:00Z" />
      <DateText value="2026-11-28T09:30:00Z" format="datetime" />
    </Stack>
  );
}
`;

function Demo() {
	return (
		<Stack gap="xs" align="center">
			<DateText value="2026-11-28T09:30:00Z" />
			<DateText value="2026-11-28T09:30:00Z" format="datetime" />
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
