import { Button, Select, Stack, Switch } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { SettingRow } from "../SettingRow";

const code = `
import { Button, Select, Stack, Switch } from "@mantine/core";
import { SettingRow } from "mantine-blocks";

function Demo() {
  return (
    <Stack>
      <SettingRow title="Two-factor authentication" description="Asks for a code from an app at every sign-in">
        <Switch defaultChecked />
      </SettingRow>

      <SettingRow title="Email digest" description="A summary of what changed in your projects">
        <Select w={140} data={["Daily", "Weekly", "Never"]} defaultValue="Weekly" />
      </SettingRow>

      <SettingRow title="Delete workspace" description="Removes every project and member. This can't be undone.">
        <Button color="danger" variant="light">
          Delete
        </Button>
      </SettingRow>
    </Stack>
  );
}
`;

function Demo() {
	return (
		<Stack>
			<SettingRow title="Two-factor authentication" description="Asks for a code from an app at every sign-in">
				<Switch defaultChecked />
			</SettingRow>

			<SettingRow title="Email digest" description="A summary of what changed in your projects">
				<Select w={140} data={["Daily", "Weekly", "Never"]} defaultValue="Weekly" />
			</SettingRow>

			<SettingRow title="Delete workspace" description="Removes every project and member. This can't be undone.">
				<Button color="danger" variant="light">
					Delete
				</Button>
			</SettingRow>
		</Stack>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
