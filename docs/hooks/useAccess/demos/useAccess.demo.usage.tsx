import { Stack, TextInput } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type AccessControlProvider, Refine } from "@refinedev/core";
import { useAccess } from "mantine-blocks/refine";

const accessControlProvider: AccessControlProvider = {
	can: async ({ action }) => {
		await new Promise((resolve) => setTimeout(resolve, 600));

		if (action === "billing") return { can: false, reason: "Only owners can change billing details" };

		return { can: true };
	},
};

const code = `
import { Stack, TextInput } from "@mantine/core";
import { Refine } from "@refinedev/core";
import { useAccess } from "mantine-blocks/refine";

const accessControlProvider = {
  can: async ({ action }) => {
    if (action === "billing") return { can: false, reason: "Only owners can change billing details" };

    return { can: true };
  },
};

function WorkspaceSettings() {
  const renaming = useAccess({ resource: "workspace", action: "rename" });
  const billing = useAccess({ resource: "workspace", action: "billing" });

  return (
    <Stack>
      <TextInput
        label="Workspace name"
        defaultValue="Acme"
        readOnly={!renaming.can}
        description={renaming.disabledReason}
      />
      <TextInput
        label="Billing email"
        defaultValue="billing@acme.example"
        readOnly={!billing.can}
        description={billing.disabledReason}
      />
    </Stack>
  );
}

function Demo() {
  return (
    <Refine accessControlProvider={accessControlProvider}>
      <WorkspaceSettings />
    </Refine>
  );
}
`;

function WorkspaceSettings() {
	const renaming = useAccess({ resource: "workspace", action: "rename" });
	const billing = useAccess({ resource: "workspace", action: "billing" });

	return (
		<Stack>
			<TextInput
				label="Workspace name"
				defaultValue="Acme"
				readOnly={!renaming.can}
				description={renaming.disabledReason}
			/>
			<TextInput
				label="Billing email"
				defaultValue="billing@acme.example"
				readOnly={!billing.can}
				description={billing.disabledReason}
			/>
		</Stack>
	);
}

function Demo() {
	return (
		<Refine accessControlProvider={accessControlProvider} options={{ disableTelemetry: true }}>
			<WorkspaceSettings />
		</Refine>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code, maxWidth: 400, centered: true };
