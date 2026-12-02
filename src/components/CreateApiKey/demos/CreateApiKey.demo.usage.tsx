import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import type { ApiScope } from "../../../shared/apiKeys";
import { CreateApiKey } from "../CreateApiKey";

const scopes: ApiScope[] = [
	{ key: "issues", group: "Work", label: "Issues" },
	{ key: "comments", group: "Work", label: "Comments" },
	{ key: "members", group: "Workspace", label: "Members", readOnly: true },
	{ key: "webhooks", group: "Workspace", label: "Webhooks" },
];

function Demo() {
	const [names, setNames] = useState(["Production backend"]);

	return (
		<Stack align="center">
			<CreateApiKey
				scopes={scopes}
				existingNames={names}
				onCreate={async ({ name }) => {
					await new Promise((resolve) => setTimeout(resolve, 600));
					setNames((current) => [...current, name]);

					return { secret: "trk_live_4f9a1c7e2b8d6035a9e1f4c2" };
				}}
			>
				<Button leftSection={<IconPlus size="1em" />}>Create key</Button>
			</CreateApiKey>
			<Text size="sm" c="dimmed">
				Keys: {names.join(", ")}
			</Text>
		</Stack>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { type ApiScope, CreateApiKey } from "mantine-blocks";
import { useState } from "react";

const scopes: ApiScope[] = [
  { key: "issues", group: "Work", label: "Issues" },
  { key: "comments", group: "Work", label: "Comments" },
  { key: "members", group: "Workspace", label: "Members", readOnly: true },
  { key: "webhooks", group: "Workspace", label: "Webhooks" },
];

function Demo() {
  const [names, setNames] = useState(["Production backend"]);

  return (
    <Stack align="center">
      <CreateApiKey
        scopes={scopes}
        existingNames={names}
        onCreate={async ({ name }) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setNames((current) => [...current, name]);

          return { secret: "trk_live_4f9a1c7e2b8d6035a9e1f4c2" };
        }}
      >
        <Button leftSection={<IconPlus size="1em" />}>Create key</Button>
      </CreateApiKey>
      <Text size="sm" c="dimmed">
        Keys: {names.join(", ")}
      </Text>
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
