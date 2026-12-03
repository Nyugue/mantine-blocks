import { Button, Group } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type AccessControlProvider, Refine } from "@refinedev/core";
import { PermissionGate } from "../PermissionGate";

const accessControlProvider: AccessControlProvider = {
	can: async ({ action }) => {
		await new Promise((resolve) => setTimeout(resolve, 600));

		if (action === "refund") return { can: false, reason: "Only finance can refund invoices" };

		return { can: action === "edit" };
	},
};

const code = `
import { Button, Group } from "@mantine/core";
import { Refine } from "@refinedev/core";
import { PermissionGate } from "mantine-blocks/refine";

const accessControlProvider = {
  can: async ({ action }) => {
    if (action === "refund") return { can: false, reason: "Only finance can refund invoices" };

    return { can: action === "edit" };
  },
};

function Demo() {
  return (
    <Refine accessControlProvider={accessControlProvider}>
      <Group>
        <PermissionGate resource="invoices" action="edit">
          <Button>Edit</Button>
        </PermissionGate>

        <PermissionGate resource="invoices" action="refund">
          <Button>Refund</Button>
        </PermissionGate>

        <PermissionGate resource="invoices" action="delete">
          <Button>Delete</Button>
        </PermissionGate>
      </Group>
    </Refine>
  );
}
`;

function Demo() {
	return (
		<Refine accessControlProvider={accessControlProvider} options={{ disableTelemetry: true }}>
			<Group>
				<PermissionGate resource="invoices" action="edit">
					<Button>Edit</Button>
				</PermissionGate>

				<PermissionGate resource="invoices" action="refund">
					<Button>Refund</Button>
				</PermissionGate>

				<PermissionGate resource="invoices" action="delete">
					<Button>Delete</Button>
				</PermissionGate>
			</Group>
		</Refine>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, centered: true };
