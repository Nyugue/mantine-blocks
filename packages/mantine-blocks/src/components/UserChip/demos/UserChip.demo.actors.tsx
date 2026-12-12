import { Stack } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { UserChip } from "../UserChip";

const code = `
import { Stack } from "@mantine/core";
import { UserChip } from "mantine-blocks";

function Demo() {
  return (
    <Stack gap="sm">
      <UserChip user={{ name: "Ada Moreau" }} />
      <UserChip user={{ type: "system", name: "nightly-sync" }}>as ada@example.com</UserChip>
      <UserChip user={{ type: "api_key", name: "Production backend" }} />
    </Stack>
  );
}
`;

function Demo() {
	return (
		<Stack gap="sm">
			<UserChip user={{ name: "Ada Moreau" }} />
			<UserChip user={{ type: "system", name: "nightly-sync" }}>as ada@example.com</UserChip>
			<UserChip user={{ type: "api_key", name: "Production backend" }} />
		</Stack>
	);
}

export const actors: MantineDemo = { type: "code", component: Demo, code, centered: true };
