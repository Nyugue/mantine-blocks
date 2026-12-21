import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { Workspace } from "../../WorkspaceSwitcher/WorkspaceSwitcher";
import { WorkspacePicker } from "../WorkspacePicker";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const workspaces: Workspace[] = [
	{ id: "ws_northwind", name: "Northwind", description: "Pro · Owner" },
	{ id: "ws_blue_harbor", name: "Blue Harbor Studio", description: "Starter · Member" },
	{ id: "ws_kestrel", name: "Kestrel Analytics", description: "Removed you yesterday" },
];

function Demo() {
	const [message, setMessage] = useState<string | null>(null);

	if (message) {
		return (
			<Stack align="center">
				<Text>{message}</Text>
				<Button variant="default" onClick={() => setMessage(null)}>
					Back
				</Button>
			</Stack>
		);
	}

	return (
		<WorkspacePicker
			maw={400}
			mx="auto"
			workspaces={workspaces}
			onPick={async (id) => {
				await wait();

				if (id === "ws_kestrel") {
					throw new Error("You're no longer a member of Kestrel Analytics.");
				}

				setMessage(`Opened ${workspaces.find((workspace) => workspace.id === id)?.name}`);
			}}
			createHref="#create-workspace"
			name="Ada Moreau"
			email="ada@northwind.dev"
			onSignOut={async () => {
				await wait();
				setMessage("Signed out");
			}}
		/>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { type Workspace, WorkspacePicker } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const workspaces: Workspace[] = [
  { id: "ws_northwind", name: "Northwind", description: "Pro · Owner" },
  { id: "ws_blue_harbor", name: "Blue Harbor Studio", description: "Starter · Member" },
  { id: "ws_kestrel", name: "Kestrel Analytics", description: "Removed you yesterday" },
];

function Demo() {
  const [message, setMessage] = useState<string | null>(null);

  if (message)
    return (
      <Stack align="center">
        <Text>{message}</Text>
        <Button variant="default" onClick={() => setMessage(null)}>
          Back
        </Button>
      </Stack>
    );

  return (
    <WorkspacePicker
      maw={400}
      mx="auto"
      workspaces={workspaces}
      onPick={async (id) => {
        await wait();

        if (id === "ws_kestrel") {
          throw new Error("You're no longer a member of Kestrel Analytics.");
        }

        setMessage(\`Opened \${workspaces.find((workspace) => workspace.id === id)?.name}\`);
      }}
      createHref="#create-workspace"
      name="Ada Moreau"
      email="ada@northwind.dev"
      onSignOut={async () => {
        await wait();
        setMessage("Signed out");
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
