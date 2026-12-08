import {
	Avatar,
	Box,
	Center,
	type Factory,
	factory,
	Group,
	Loader,
	type MantineColorScheme,
	Menu,
	type MenuProps,
	SegmentedControl,
	Text,
	UnstyledButton,
	useMantineColorScheme,
	useProps,
	VisuallyHidden,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { IconDeviceDesktop, IconKeyboard, IconLogout, IconMoon, IconSun } from "@tabler/icons-react";
import { type ReactNode, useId } from "react";
import { useAsyncAction } from "../../shared/asyncAction";
import { useShortcutsDialog } from "../../shared/shortcuts";
import { ShortcutHint } from "../ShortcutHint/ShortcutHint";
import { UserChip, type UserChipUser } from "../UserChip/UserChip";
import classes from "./UserMenu.module.css";

export interface UserMenuProps extends Omit<MenuProps, "children"> {
	/** The signed-in user, shown as the menu's avatar and at its top */
	user: UserChipUser;
	/** The app's own items, as Mantine's `Menu.Item` */
	children?: ReactNode;
	/** Adds a sign-out item. The menu stays open while it runs and shows the error if it throws. */
	onSignOut?: () => unknown;
	/** Shows the name beside the avatar, in a button as wide as its container */
	withName?: boolean;
	/** Shows a light, dark and system theme switch @default true */
	withColorScheme?: boolean;
	/** Accessible name of the avatar button @default (user) => `Account menu for ${user.name}` */
	targetLabel?: (user: UserChipUser) => string;
	/** @default "Theme" */
	colorSchemeLabel?: string;
	/** @default "Light" */
	lightLabel?: string;
	/** @default "Dark" */
	darkLabel?: string;
	/** @default "System" */
	systemLabel?: string;
	/** Opens the `ShortcutsDialog`, shown while one is mounted @default "Keyboard shortcuts" */
	shortcutsLabel?: string;
	/** @default "Sign out" */
	signOutLabel?: string;
	/** Shown when `onSignOut` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type UserMenuFactory = Factory<{
	props: UserMenuProps;
}>;

const defaultProps = {
	withColorScheme: true,
	targetLabel: (user: UserChipUser) => `Account menu for ${user.name}`,
	colorSchemeLabel: "Theme",
	lightLabel: "Light",
	darkLabel: "Dark",
	systemLabel: "System",
	shortcutsLabel: "Keyboard shortcuts",
	signOutLabel: "Sign out",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<UserMenuProps>;

export const UserMenu = factory<UserMenuFactory>((_props) => {
	"use memo";

	const {
		user,
		children,
		onSignOut,
		withName,
		withColorScheme,
		targetLabel,
		colorSchemeLabel,
		lightLabel,
		darkLabel,
		systemLabel,
		shortcutsLabel,
		signOutLabel,
		errorMessage,
		opened: openedProp,
		defaultOpened,
		onChange,
		...others
	} = useProps("UserMenu", defaultProps, _props);

	const [opened, setOpened] = useUncontrolled({
		value: openedProp,
		defaultValue: defaultOpened,
		finalValue: false,
		onChange,
	});

	const { colorScheme, setColorScheme } = useMantineColorScheme();
	const dialog = useShortcutsDialog();
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const colorSchemeId = useId();

	const scheme = (value: MantineColorScheme, label: string, icon: ReactNode) => ({
		value,
		label: (
			<Center>
				{icon}
				<VisuallyHidden>{label}</VisuallyHidden>
			</Center>
		),
	});

	const signOut = (action: NonNullable<typeof onSignOut>) =>
		run(async () => {
			await action();
			setOpened(false);
		});

	return (
		<Menu position="bottom-end" opened={opened} onChange={setOpened} {...others}>
			<Menu.Target>
				{withName ? (
					<UnstyledButton aria-label={targetLabel(user)} className={classes.named}>
						<UserChip user={user} size="md" />
					</UnstyledButton>
				) : (
					<UnstyledButton aria-label={targetLabel(user)} bdrs="xl">
						<Avatar src={user.avatarUrl} name={user.name} color={user.color ?? "initials"} />
					</UnstyledButton>
				)}
			</Menu.Target>

			<Menu.Dropdown>
				<Box px="sm" py="xs">
					<UserChip user={user} withEmail />
				</Box>

				{(children || dialog) && <Menu.Divider />}
				{children}
				{dialog && (
					<Menu.Item
						leftSection={<IconKeyboard size="1em" aria-hidden />}
						rightSection={dialog.shortcut && <ShortcutHint keys={dialog.shortcut} />}
						onClick={dialog.open}
					>
						{shortcutsLabel}
					</Menu.Item>
				)}

				{withColorScheme && (
					<>
						<Menu.Divider />
						<Group justify="space-between" wrap="nowrap" gap="md" px="sm" py="xs">
							<Text size="sm" id={colorSchemeId}>
								{colorSchemeLabel}
							</Text>
							<SegmentedControl
								size="xs"
								aria-labelledby={colorSchemeId}
								value={colorScheme}
								onChange={(value) => setColorScheme(value as MantineColorScheme)}
								data={[
									scheme("light", lightLabel, <IconSun size="1em" aria-hidden />),
									scheme("dark", darkLabel, <IconMoon size="1em" aria-hidden />),
									scheme("auto", systemLabel, <IconDeviceDesktop size="1em" aria-hidden />),
								]}
							/>
						</Group>
					</>
				)}

				{onSignOut && (
					<>
						<Menu.Divider />
						<Menu.Item
							leftSection={pending ? <Loader size="xs" /> : <IconLogout size="1em" aria-hidden />}
							disabled={pending}
							closeMenuOnClick={false}
							onClick={() => signOut(onSignOut)}
						>
							{signOutLabel}
						</Menu.Item>
						{failure && (
							<Text size="xs" c="danger" px="sm" pb="xs" role="alert">
								{failure}
							</Text>
						)}
					</>
				)}
			</Menu.Dropdown>
		</Menu>
	);
});

UserMenu.displayName = "mantine-blocks/UserMenu";
