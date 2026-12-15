import { Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import { type Workspace, WorkspaceSwitcher } from "../WorkspaceSwitcher";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const workspaces: Workspace[] = [
	{ id: "ws_northwind", name: "Northwind", description: "Pro · Owner" },
	{ id: "ws_blue_harbor", name: "Blue Harbor Studio", description: "Starter · Member" },
	{ id: "ws_kestrel", name: "Kestrel Analytics", description: "Removed you yesterday" },
];

function Demo() {
	const [workspace, setWorkspace] = useState("ws_northwind");
	const [created, setCreated] = useState(0);

	return (
		<Stack maw={260}>
			<WorkspaceSwitcher
				workspaces={workspaces}
				value={workspace}
				onChange={async (id) => {
					await wait();

					if (id === "ws_kestrel") {
						throw new Error("You're no longer a member of Kestrel Analytics.");
					}

					setWorkspace(id);
				}}
				onCreate={() => setCreated((count) => count + 1)}
			/>
			<Text size="sm" c="dimmed">
				{created === 0 ? `Working in ${workspace}` : `"Create a workspace" picked ${created} times`}
			</Text>
		</Stack>
	);
}

const code = `
import { Stack, Text } from "@mantine/core";
import { type Workspace, WorkspaceSwitcher } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const workspaces: Workspace[] = [
  { id: "ws_northwind", name: "Northwind", description: "Pro · Owner" },
  { id: "ws_blue_harbor", name: "Blue Harbor Studio", description: "Starter · Member" },
  { id: "ws_kestrel", name: "Kestrel Analytics", description: "Removed you yesterday" },
];

function Demo() {
  const [workspace, setWorkspace] = useState("ws_northwind");
  const [created, setCreated] = useState(0);

  return (
    <Stack maw={260}>
      <WorkspaceSwitcher
        workspaces={workspaces}
        value={workspace}
        onChange={async (id) => {
          await wait();

          if (id === "ws_kestrel") {
            throw new Error("You're no longer a member of Kestrel Analytics.");
          }

          setWorkspace(id);
        }}
        onCreate={() => setCreated((count) => count + 1)}
      />
      <Text size="sm" c="dimmed">
        {created === 0 ? \`Working in \${workspace}\` : \`"Create a workspace" picked \${created} times\`}
      </Text>
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
