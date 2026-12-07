import { Stack, TextInput } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import type { Can } from "../../../shared/access";
import { ResourceProvider } from "../../../shared/resources";
import { useAccess } from "../../useAccess";

const can: Can = async ({ action }) => {
	await new Promise((resolve) => setTimeout(resolve, 600));

	return action !== "billing" || { can: false, reason: "Only owners can change billing details" };
};

const noResources: never[] = [];

const code = `
import { Stack, TextInput } from "@mantine/core";
import { BlocksProvider, useAccess } from "mantine-blocks";

const can = ({ action }) =>
  action !== "billing" || { can: false, reason: "Only owners can change billing details" };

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
    <BlocksProvider can={can}>
      <WorkspaceSettings />
    </BlocksProvider>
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
		<ResourceProvider resources={noResources} can={can}>
			<WorkspaceSettings />
		</ResourceProvider>
	);
}

export const useAccessHook: MantineDemo = { type: "code", component: Demo, code, maxWidth: 400, centered: true };
