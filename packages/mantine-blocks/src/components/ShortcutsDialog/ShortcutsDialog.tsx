import {
	type Factory,
	factory,
	Group,
	Modal,
	type ModalProps,
	type ModalStylesNames,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useResolvedStylesApi,
	useStyles,
} from "@mantine/core";
import { type MouseEvent, type ReactElement, type ReactNode, use, useEffect } from "react";
import { useShortcut } from "../../hooks/useShortcut";
import { withTrigger } from "../../shared/asyncAction";
import { type DialogStateProps, useDialogState } from "../../shared/dialogState";
import { type RegisteredShortcut, ShortcutStoreContext, useRegisteredShortcuts } from "../../shared/shortcuts";
import { type Shortcut, ShortcutHint } from "../ShortcutHint/ShortcutHint";

export type ShortcutsDialogStylesNames = ModalStylesNames | "sections" | "section" | "sectionLabel" | "item";

export interface ShortcutsDialogProps
	extends Omit<
			ModalProps,
			"opened" | "onClose" | "title" | "children" | "classNames" | "styles" | "vars" | "unstyled" | "attributes"
		>,
		StylesApiProps<ShortcutsDialogFactory>,
		DialogStateProps {
	/** A trigger, such as a help button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Opens the dialog, which then lists itself. `null` leaves opening to the trigger or `opened`. @default "?" */
	shortcut?: Shortcut | null;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** @default "Keyboard shortcuts" */
	title?: ReactNode;
	/** Describes the dialog's own shortcut in the list @default "Show keyboard shortcuts" */
	shortcutDescription?: string;
}

export type ShortcutsDialogFactory = Factory<{
	props: ShortcutsDialogProps;
	stylesNames: ShortcutsDialogStylesNames;
}>;

const defaultProps = {
	shortcut: "?",
	title: "Keyboard shortcuts",
	closeLabel: "Close",
	shortcutDescription: "Show keyboard shortcuts",
} satisfies Partial<ShortcutsDialogProps>;

function byGroup(shortcuts: RegisteredShortcut[]) {
	const groups = new Map<string | undefined, RegisteredShortcut[]>([[undefined, []]]);

	for (const shortcut of shortcuts) {
		groups.set(shortcut.group, [...(groups.get(shortcut.group) ?? []), shortcut]);
	}

	return [...groups].filter(([, items]) => items.length > 0);
}

export const ShortcutsDialog = factory<ShortcutsDialogFactory>((_props) => {
	"use memo";

	const props = useProps("ShortcutsDialog", defaultProps, _props);
	const {
		children,
		shortcut,
		opened: openedProp,
		onOpen,
		onClose,
		closeLabel,
		title,
		shortcutDescription,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<ShortcutsDialogFactory>({
		name: "ShortcutsDialog",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});
	const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<ShortcutsDialogFactory>({
		classNames,
		styles,
		props: props,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });

	const shortcuts = useRegisteredShortcuts();

	const store = use(ShortcutStoreContext);

	useShortcut(shortcut, () => setOpened(true), { description: shortcutDescription });

	useEffect(() => {
		store?.setDialog({ shortcut });

		return () => store?.setDialog(null);
	}, [store, shortcut]);
	useEffect(() => store?.onOpenDialog(() => setOpened(true)), [store, setOpened]);

	return (
		<>
			{withTrigger(children, () => setOpened(true))}
			<Modal
				opened={opened}
				onClose={() => setOpened(false)}
				title={title}
				closeButtonProps={{ "aria-label": closeLabel }}
				classNames={resolvedClassNames}
				styles={resolvedStyles}
				unstyled={unstyled}
				attributes={attributes}
				{...others}
			>
				<Stack gap="lg" {...getStyles("sections")}>
					{byGroup(shortcuts).map(([group, items]) => (
						<Stack key={group ?? ""} gap="xs" {...getStyles("section")}>
							{group && (
								<Text component="h3" size="sm" fw={600} c="dimmed" m={0} {...getStyles("sectionLabel")}>
									{group}
								</Text>
							)}
							{items.map((item) => (
								<Group
									key={`${item.keys.join()} ${item.description}`}
									justify="space-between"
									wrap="nowrap"
									{...getStyles("item")}
								>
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
