import { type Factory, factory, Group, Modal, type ModalProps, Stack, Text, useProps } from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { type MouseEvent, type ReactElement, type ReactNode, use, useEffect } from "react";
import { useShortcut } from "../../hooks/useShortcut";
import { withTrigger } from "../../shared/asyncAction";
import { type RegisteredShortcut, ShortcutStoreContext, useRegisteredShortcuts } from "../../shared/shortcuts";
import { type Shortcut, ShortcutHint } from "../ShortcutHint/ShortcutHint";

export interface ShortcutsDialogProps
	extends Omit<ModalProps, "opened" | "onClose" | "onChange" | "title" | "children"> {
	/** A trigger, such as a help button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Opens the dialog, which then lists itself. `null` leaves opening to the trigger or `opened`. @default "?" */
	shortcut?: Shortcut | null;
	/** Opens the dialog from the app's own state, such as a menu item */
	opened?: boolean;
	onChange?: (opened: boolean) => void;
	/** @default "Keyboard shortcuts" */
	title?: ReactNode;
	/** Describes the dialog's own shortcut in the list @default "Show keyboard shortcuts" */
	shortcutLabel?: string;
}

export type ShortcutsDialogFactory = Factory<{
	props: ShortcutsDialogProps;
}>;

const defaultProps = {
	shortcut: "?",
	title: "Keyboard shortcuts",
	shortcutLabel: "Show keyboard shortcuts",
} satisfies Partial<ShortcutsDialogProps>;

function byGroup(shortcuts: RegisteredShortcut[]) {
	const groups = new Map<string | undefined, RegisteredShortcut[]>([[undefined, []]]);

	for (const shortcut of shortcuts) groups.set(shortcut.group, [...(groups.get(shortcut.group) ?? []), shortcut]);

	return [...groups].filter(([, items]) => items.length > 0);
}

export const ShortcutsDialog = factory<ShortcutsDialogFactory>((_props) => {
	"use memo";

	const {
		children,
		shortcut,
		opened: openedProp,
		onChange,
		title,
		shortcutLabel,
		...others
	} = useProps("ShortcutsDialog", defaultProps, _props);

	const [opened, setOpened] = useUncontrolled({ value: openedProp, finalValue: false, onChange });
	const shortcuts = useRegisteredShortcuts();

	const store = use(ShortcutStoreContext);

	useShortcut(shortcut, () => setOpened(true), { description: shortcutLabel });

	useEffect(() => {
		store?.setDialog({ shortcut });

		return () => store?.setDialog(null);
	}, [store, shortcut]);

	useEffect(() => store?.onOpenDialog(() => setOpened(true)), [store, setOpened]);

	return (
		<>
			{withTrigger(children, () => setOpened(true))}
			<Modal opened={opened} onClose={() => setOpened(false)} title={title} {...others}>
				<Stack gap="lg">
					{byGroup(shortcuts).map(([group, items]) => (
						<Stack key={group ?? ""} gap="xs">
							{group && (
								<Text component="h3" size="sm" fw={600} c="dimmed" m={0}>
									{group}
								</Text>
							)}
							{items.map((item) => (
								<Group key={`${item.keys.join()} ${item.description}`} justify="space-between" wrap="nowrap">
									<Text size="sm">{item.description}</Text>
									<ShortcutHint keys={item.keys} />
								</Group>
							))}
						</Stack>
					))}
				</Stack>
			</Modal>
		</>
	);
});

ShortcutsDialog.displayName = "mantine-blocks/ShortcutsDialog";
