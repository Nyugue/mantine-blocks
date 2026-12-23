import {
	ActionBar,
	type ActionBarProps,
	Box,
	Button,
	type Factory,
	factory,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import { type LeaveMessages, leaveDefaults, useUnsavedChangesGuard } from "../../hooks/useUnsavedChangesGuard";

export type SaveBarStylesNames = "root" | "label" | "divider";

export interface SaveBarProps
	extends Omit<
			ActionBarProps,
			"opened" | "onClose" | "children" | "classNames" | "styles" | "vars" | "unstyled" | "attributes"
		>,
		LeaveMessages,
		StylesApiProps<SaveBarFactory> {
	/** Whether the values differ from the saved ones, such as `form.useDirty()`. Closing or reloading the page, or leaving it through the provider's `blockerComponent`, asks first while it's true. */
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
	...leaveDefaults,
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
		leaveMessage,
		leaveLabel,
		stayLabel,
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

	const { leaveModal } = useUnsavedChangesGuard(dirty, leaveMessage, { leaveLabel, stayLabel });

	const failed = Boolean(error);
	const opened = dirty || saving === true || failed;

	return (
		<>
			<ActionBar opened={opened} withinPortal={false} unstyled={unstyled} {...getStyles("root")} {...others}>
				{failed ? (
					<Text key="error" fw={500} px="xs" c="danger" role="alert" {...getStyles("label")}>
						{error}
					</Text>
				) : (
					<Text key="dirty" fw={500} px="xs" {...getStyles("label")}>
						{dirtyLabel}
					</Text>
				)}

				<ActionBar.Divider {...getStyles("divider")} />

				<Button variant="subtle" disabled={saving} onClick={onDiscard}>
					{discardLabel}
				</Button>
				<Button variant="filled" type="submit" loading={saving}>
					{saveLabel}
				</Button>
			</ActionBar>
			{/* Room under the form while the bar floats over its end: the bar's height and its distance from the bottom */}
			{opened && (
				<Box
					aria-hidden
					h="calc(var(--blocks-control-height) + 2 * var(--mantine-spacing-xs) + var(--mantine-spacing-xl))"
				/>
			)}
			{!saving && leaveModal}
		</>
	);
});

SaveBar.displayName = "mantine-blocks/SaveBar";
