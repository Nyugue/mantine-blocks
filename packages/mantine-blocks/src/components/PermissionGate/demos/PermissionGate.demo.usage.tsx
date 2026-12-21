import { Button, Group } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { PermissionGate } from "../PermissionGate";

const code = `
import { Button, Group } from "@mantine/core";
import { PermissionGate } from "mantine-blocks";

function Demo() {
  return (
    <Group>
      <PermissionGate disabledReason="Paid invoices can't be edited">
        <Button variant="filled">Edit</Button>
      </PermissionGate>

      <PermissionGate allowed={false}>
        <Button variant="filled">Refund</Button>
      </PermissionGate>
    </Group>
  );
}
`;

function Demo() {
	return (
		<Group>
			<PermissionGate disabledReason="Paid invoices can't be edited">
				<Button variant="filled">Edit</Button>
			</PermissionGate>

			<PermissionGate allowed={false}>
				<Button variant="filled">Refund</Button>
			</PermissionGate>
		</Group>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
