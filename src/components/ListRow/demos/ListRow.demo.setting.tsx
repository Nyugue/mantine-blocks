import { Button, Select, Stack, Switch } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { ListRow } from "../ListRow";

const code = `
import { Button, Select, Stack, Switch } from "@mantine/core";
import { ListRow } from "mantine-blocks";

function Demo() {
  return (
    <Stack>
      <ListRow label="Two-factor authentication" description="Asks for a code from an app at every sign-in">
        <Switch defaultChecked />
      </ListRow>

      <ListRow label="Email digest" description="A summary of what changed in your projects">
        <Select w={140} data={["Daily", "Weekly", "Never"]} defaultValue="Weekly" />
      </ListRow>

      <ListRow label="Delete workspace" description="Removes every project and member. This can't be undone.">
        <Button color="danger" variant="light">
          Delete
        </Button>
      </ListRow>
    </Stack>
  );
}
`;

function Demo() {
	return (
		<Stack>
			<ListRow label="Two-factor authentication" description="Asks for a code from an app at every sign-in">
				<Switch defaultChecked />
			</ListRow>

			<ListRow label="Email digest" description="A summary of what changed in your projects">
				<Select w={140} data={["Daily", "Weekly", "Never"]} defaultValue="Weekly" />
			</ListRow>

			<ListRow label="Delete workspace" description="Removes every project and member. This can't be undone.">
				<Button color="danger" variant="light">
					Delete
				</Button>
			</ListRow>
		</Stack>
	);
}

export const setting: MantineDemo = { type: "code", component: Demo, code };
