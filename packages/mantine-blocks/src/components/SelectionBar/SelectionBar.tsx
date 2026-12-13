import {
	ActionBar,
	type ActionBarProps,
	Button,
	type Factory,
	factory,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import type { ReactNode } from "react";
import { formatNumber } from "../../core/format";
import type { RecordSelection } from "../../hooks/useRecordSelection";
import { useFormatSettings } from "../../theme/BlocksProvider";

export type SelectionBarStylesNames = "root" | "label" | "divider" | "closeButton";

export interface SelectionBarProps
	extends Omit<
			ActionBarProps,
			"opened" | "onClose" | "children" | "classNames" | "styles" | "vars" | "unstyled" | "attributes"
		>,
		StylesApiProps<SelectionBarFactory> {
	/** From `useRecordSelection` */
	selection: Pick<RecordSelection, "count" | "total" | "canSelectAll" | "selectAll" | "clear">;
	/** The bulk actions */
	children?: ReactNode;
	/** Says how many are selected @default (count, formatted) => `${formatted} selected` */
	countLabel?: (count: number, formatted: string) => string;
	/** Offers to select the records on every page, once the whole page is selected @default (total, formatted) => `Select all ${formatted}` */
	selectAllLabel?: (total: number, formatted: string) => string;
	/** Accessible name of the close button, which clears the selection @default "Clear selection" */
	clearLabel?: string;
}

export type SelectionBarFactory = Factory<{
	props: SelectionBarProps;
	ref: HTMLDivElement;
	stylesNames: SelectionBarStylesNames;
}>;

const defaultProps = {
	shadow: "md",
	withBorder: true,
	withinPortal: false,
	countLabel: (_: number, formatted: string) => `${formatted} selected`,
	selectAllLabel: (_: number, formatted: string) => `Select all ${formatted}`,
	clearLabel: "Clear selection",
} satisfies Partial<SelectionBarProps>;

export const SelectionBar = factory<SelectionBarFactory>((_props) => {
	"use memo";

	const props = useProps("SelectionBar", defaultProps, _props);
	const {
		selection,
		children,
		countLabel,
		selectAllLabel,
		clearLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<SelectionBarFactory>({
		name: "SelectionBar",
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

	const [{ locale }] = useFormatSettings();
	const format = (value: number) => formatNumber(value, { locale });
	const total = selection.total ?? 0;
	const label = countLabel(selection.count, format(selection.count));

	return (
		<ActionBar
			opened={selection.count > 0}
			onClose={selection.clear}
			announcement={label}
			aria-label={label}
			unstyled={unstyled}
			{...getStyles("root")}
			{...others}
		>
			<Text size="sm" fw={500} px="xs" {...getStyles("label")}>
				{label}
			</Text>
			{selection.canSelectAll && (
				<Button variant="subtle" size="xs" onClick={selection.selectAll}>
					{selectAllLabel(total, format(total))}
				</Button>
			)}
			<ActionBar.Divider {...getStyles("divider")} />
			{children}
			<ActionBar.CloseButton aria-label={clearLabel} {...getStyles("closeButton")} />
		</ActionBar>
	);
});

SelectionBar.displayName = "mantine-blocks/SelectionBar";
