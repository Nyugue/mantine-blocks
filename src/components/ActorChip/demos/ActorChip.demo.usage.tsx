import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { ActorChip } from "../ActorChip";

const code = `
import { Stack } from "@mantine/core";
import { ActorChip } from "mantine-blocks";

function Demo() {
  return (
    <Stack gap="sm">
      <ActorChip actor={{ type: "user", name: "Ada Moreau" }} />
      <ActorChip actor={{ type: "system", name: "nightly-sync" }}>as ada@example.com</ActorChip>
      <ActorChip actor={{ type: "api_key", name: "Production backend" }} />
    </Stack>
  );
}
`;

function Demo() {
	return (
		<Stack gap="sm">
			<ActorChip actor={{ type: "user", name: "Ada Moreau" }} />
			<ActorChip actor={{ type: "system", name: "nightly-sync" }}>as ada@example.com</ActorChip>
			<ActorChip actor={{ type: "api_key", name: "Production backend" }} />
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
