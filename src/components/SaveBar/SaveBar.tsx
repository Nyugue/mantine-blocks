import { ActionBar, type ActionBarProps, Button, type Factory, factory, Text, useProps } from "@mantine/core";
import type { ReactNode } from "react";
import { useUnsavedChangesGuard } from "../../hooks/useUnsavedChangesGuard";

export interface SaveBarProps extends Omit<ActionBarProps, "opened" | "onClose" | "children"> {
	/** Whether the values differ from the saved ones, such as `form.isDirty()`. Closing or reloading the page asks first while it's true. */
	dirty: boolean;
	/** While the save runs, such as `form.submitting`. Shows Save as loading. */
	saving?: boolean;
	/** Why the last save failed, which keeps the bar open: clear it when a save starts and on discard */
	error?: ReactNode;
	/** Restores the saved values, such as `form.reset` */
	onDiscard: () => void;
	/** @default "Unsaved changes" */
	dirtyLabel?: ReactNode;
	/** @default "Discard" */
	discardLabel?: ReactNode;
	/** @default "Save" */
	saveLabel?: ReactNode;
}

export type SaveBarFactory = Factory<{
	props: SaveBarProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	dirtyLabel: "Unsaved changes",
	discardLabel: "Discard",
	saveLabel: "Save",
} satisfies Partial<SaveBarProps>;

export const SaveBar = factory<SaveBarFactory>((_props) => {
	"use memo";

	const { dirty, saving, error, onDiscard, dirtyLabel, discardLabel, saveLabel, ...others } = useProps(
		"SaveBar",
		defaultProps,
		_props,
	);

	useUnsavedChangesGuard(dirty);

	const failed = Boolean(error);

	return (
		<ActionBar opened={dirty || saving === true || failed} withinPortal={false} {...others}>
			{failed ? (
				<Text key="error" size="sm" fw={500} px="xs" c="danger" role="alert">
					{error}
				</Text>
			) : (
				<Text key="dirty" size="sm" fw={500} px="xs">
					{dirtyLabel}
				</Text>
			)}

			<ActionBar.Divider />

			<Button variant="subtle" size="xs" disabled={saving} onClick={onDiscard}>
				{discardLabel}
			</Button>
			<Button type="submit" size="xs" loading={saving}>
				{saveLabel}
			</Button>
		</ActionBar>
	);
});

SaveBar.displayName = "mantine-blocks/SaveBar";
