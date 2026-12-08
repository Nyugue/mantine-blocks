import { Group, Menu } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconSettings, IconUser } from "@tabler/icons-react";
import { useState } from "react";
import { ShortcutsDialog } from "../../ShortcutsDialog/ShortcutsDialog";
import { UserMenu, type UserMenuProps } from "../UserMenu";

const code = `
import { Group, Menu } from "@mantine/core";
import { IconSettings, IconUser } from "@tabler/icons-react";
import { ShortcutsDialog, UserMenu } from "mantine-blocks";
import { useState } from "react";

const user = { name: "Ada Moreau", email: "ada@example.com" };

function Demo() {
  const [failed, setFailed] = useState(false);

  const signOut = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (!failed) {
      setFailed(true);
      throw new Error("The server didn't answer. Try again.");
    }
  };

  return (
    <Group>
      <UserMenu user={user} onSignOut={signOut}{{props}}>
        <Menu.Item leftSection={<IconUser size="1em" />}>Profile</Menu.Item>
        <Menu.Item leftSection={<IconSettings size="1em" />}>Settings</Menu.Item>
      </UserMenu>
      <ShortcutsDialog />
    </Group>
  );
}
`;

const user = { name: "Ada Moreau", email: "ada@example.com" };

function Demo(props: Partial<UserMenuProps>) {
	const [failed, setFailed] = useState(false);

	const signOut = async () => {
		await new Promise((resolve) => setTimeout(resolve, 1000));

		if (!failed) {
			setFailed(true);
			throw new Error("The server didn't answer. Try again.");
		}
	};

	return (
		<Group>
			<UserMenu user={user} onSignOut={signOut} {...props}>
				<Menu.Item leftSection={<IconUser size="1em" />}>Profile</Menu.Item>
				<Menu.Item leftSection={<IconSettings size="1em" />}>Settings</Menu.Item>
			</UserMenu>
			<ShortcutsDialog />
		</Group>
	);
}

export const usage: MantineDemo = {
	type: "configurator",
	component: Demo,
	code,
	controls: [
		{ prop: "withName", type: "boolean", initialValue: false, libraryValue: false },
		{ prop: "withColorScheme", type: "boolean", initialValue: true, libraryValue: true },
	],
};
