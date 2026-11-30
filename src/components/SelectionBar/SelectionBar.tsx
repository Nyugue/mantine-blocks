import { ActionBar, type ActionBarProps, Button, type Factory, factory, Text, useProps } from "@mantine/core";
import type { ReactNode } from "react";
import { formatNumber } from "../../core/format";
import type { RecordSelection } from "../../hooks/useRecordSelection";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface SelectionBarProps extends Omit<ActionBarProps, "opened" | "onClose" | "children"> {
	/** From `useRecordSelection` */
	selection: Pick<RecordSelection, "count" | "total" | "canSelectAll" | "selectAll" | "clear">;
	/** The bulk actions */
	children?: ReactNode;
	/** Says how many are selected @default (count, formatted) => `${formatted} selected` */
	countLabel?: (count: number, formatted: string) => ReactNode;
	/** Offers to select the records on every page, once the whole page is selected @default (total, formatted) => `Select all ${formatted}` */
	selectAllLabel?: (total: number, formatted: string) => ReactNode;
	/** Accessible name of the close button, which clears the selection @default "Clear selection" */
	clearLabel?: string;
}

export type SelectionBarFactory = Factory<{
	props: SelectionBarProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	countLabel: (_: number, formatted: string) => `${formatted} selected`,
	selectAllLabel: (_: number, formatted: string) => `Select all ${formatted}`,
	clearLabel: "Clear selection",
} satisfies Partial<SelectionBarProps>;

export const SelectionBar = factory<SelectionBarFactory>((_props) => {
	"use memo";

	const { selection, children, countLabel, selectAllLabel, clearLabel, ...others } = useProps(
		"SelectionBar",
		defaultProps,
		_props,
	);

	const [{ locale }] = useFormatSettings();
	const format = (value: number) => formatNumber(value, { locale });

	return (
		<ActionBar opened={selection.count > 0} onClose={selection.clear} {...others}>
			<Text size="sm" fw={500} px="xs">
				{countLabel(selection.count, format(selection.count))}
			</Text>
			{selection.canSelectAll && selection.total !== undefined && (
				<Button variant="subtle" size="xs" onClick={selection.selectAll}>
					{selectAllLabel(selection.total, format(selection.total))}
				</Button>
			)}
			<ActionBar.Divider />
			{children}
			<ActionBar.CloseButton aria-label={clearLabel} />
		</ActionBar>
	);
});

SelectionBar.displayName = "mantine-blocks/SelectionBar";
