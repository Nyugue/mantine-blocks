import {
	ActionBar,
	type ActionBarProps,
	Box,
	Button,
	type Factory,
	factory,
	rem,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import { useUnsavedChangesGuard } from "../../hooks/useUnsavedChangesGuard";

export type SaveBarStylesNames = "root" | "label" | "divider";

export interface SaveBarProps
	extends Omit<
			ActionBarProps,
			"opened" | "onClose" | "children" | "classNames" | "styles" | "vars" | "unstyled" | "attributes"
		>,
		StylesApiProps<SaveBarFactory> {
	/** Whether the values differ from the saved ones, such as `form.useDirty()`. Closing or reloading the page asks first while it's true. */
	dirty: boolean;
	/** While the save runs, such as `form.submitting`. Shows Save as loading. */
	saving?: boolean;
	/** Why the last save failed, which keeps the bar open: clear it when a save starts and on discard */
	error?: ReactNode;
	/** Restores the saved values, such as `form.reset` */
	onDiscard: () => void;
	/** @default "Unsaved changes" */
	dirtyLabel?: string;
	/** @default "Discard" */
	discardLabel?: string;
	/** @default "Save" */
	saveLabel?: string;
}

export type SaveBarFactory = Factory<{
	props: SaveBarProps;
	ref: HTMLDivElement;
	stylesNames: SaveBarStylesNames;
}>;

const defaultProps = {
	dirtyLabel: "Unsaved changes",
	discardLabel: "Discard",
	saveLabel: "Save",
} satisfies Partial<SaveBarProps>;

export const SaveBar = factory<SaveBarFactory>((_props) => {
	"use memo";

	const props = useProps("SaveBar", defaultProps, _props);
	const {
		dirty,
		saving,
		error,
		onDiscard,
		dirtyLabel,
		discardLabel,
		saveLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<SaveBarFactory>({
		name: "SaveBar",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	useUnsavedChangesGuard(dirty);

	const failed = Boolean(error);
	const opened = dirty || saving === true || failed;

	return (
		<>
			<ActionBar opened={opened} withinPortal={false} unstyled={unstyled} {...getStyles("root")} {...others}>
				{failed ? (
					<Text key="error" size="sm" fw={500} px="xs" c="danger" role="alert" {...getStyles("label")}>
						{error}
					</Text>
				) : (
					<Text key="dirty" size="sm" fw={500} px="xs" {...getStyles("label")}>
						{dirtyLabel}
					</Text>
				)}

				<ActionBar.Divider {...getStyles("divider")} />

				<Button variant="subtle" size="xs" disabled={saving} onClick={onDiscard}>
					{discardLabel}
				</Button>
				<Button type="submit" size="xs" loading={saving}>
					{saveLabel}
				</Button>
			</ActionBar>
			{opened && <Box aria-hidden h={rem(80)} />}
		</>
	);
});

SaveBar.displayName = "mantine-blocks/SaveBar";
