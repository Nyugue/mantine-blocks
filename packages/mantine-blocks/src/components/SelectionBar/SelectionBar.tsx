import {
	ActionBar,
	type ActionBarProps,
	Button,
	type Factory,
	factory,
	type GetStylesApi,
	type StylesApiProps,
	Text,
	Tooltip,
	useProps,
	useStyles,
	VisuallyHidden,
} from "@mantine/core";
import { type ReactNode, useId, useState } from "react";
import { formatNumber } from "../../core/format";
import { useRegisterActions } from "../../hooks/useActions";
import type { RecordSelection } from "../../hooks/useRecordSelection";
import { type ActionForm, asks, confirmProps } from "../../shared/actions";
import { useAsyncAction } from "../../shared/asyncAction";
import { type Undoable, useUndoable } from "../../shared/undo";
import { useFormatSettings } from "../../theme/BlocksProvider";
import type { Tone } from "../../theme/createTheme";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { PermissionGate } from "../PermissionGate/PermissionGate";
import classes from "./SelectionBar.module.css";

export type SelectionBarStylesNames = "root" | "label" | "divider" | "action" | "closeButton";

/** A button of the bar, which runs `run` on the selection */
export interface BulkAction extends ActionForm, Undoable {
	/** The button's text, and the confirmation's title and button */
	label: string;
	icon?: ReactNode;
	tone?: Tone;
	/** Disables it and shows why */
	disabledReason?: ReactNode;
	/** Asks first, with this consequence, then runs */
	confirm?: ReactNode;
	/** Replaces the label in the confirmation's title, such as "Delete 3 orders" */
	title?: ReactNode;
	/** Shows it pending, such as while what it acts on loads */
	loading?: boolean;
}

export interface SelectionBarProps
	extends Omit<
			ActionBarProps,
			"opened" | "onClose" | "children" | "classNames" | "styles" | "vars" | "unstyled" | "attributes"
		>,
		StylesApiProps<SelectionBarFactory> {
	/** From `useRecordSelection` */
	selection: Pick<RecordSelection, "count" | "total" | "canSelectAll" | "selectAll" | "clear">;
	/** A button each, `{ label, icon, tone, run, confirm, title, fields, schema, defaultValues, undo, doneMessage, disabledReason, loading }`. `run` may be async: the button, or the confirmation, stays pending until it settles. `confirm` asks first with that consequence, and `fields` ask for values, which `run` gets. `undo` runs at once and offers to undo instead. While records are selected, the command palette lists them under the count. */
	actions?: (BulkAction | false | null | undefined)[];
	/** More bulk actions, after `actions` */
	children?: ReactNode;
	/** Says how many are selected @default (count, formatted) => `${formatted} selected` */
	countLabel?: (count: number, formatted: string) => string;
	/** Offers to select the records on every page, once the whole page is selected @default (total, formatted) => `Select all ${formatted}` */
	selectAllLabel?: (total: number, formatted: string) => string;
	/** Accessible name of the close button, which clears the selection @default "Clear selection" */
	clearLabel?: string;
	/** The button of the notification that offers to undo an action with `undo` @default "Undo" */
	undoLabel?: string;
	/** Shown when an action throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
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
	undoLabel: "Undo",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SelectionBarProps>;

interface BulkButtonProps {
	action: BulkAction;
	/** Lists it in the command palette, under this */
	group?: string;
	errorMessage: ReactNode;
	getStyles: GetStylesApi<SelectionBarFactory>;
}

function BulkButton({ action, group, errorMessage, getStyles }: BulkButtonProps) {
	"use memo";

	const [confirming, setConfirming] = useState(false);

	const id = useId();

	const { pending, failure, run } = useAsyncAction(errorMessage);

	const { label, icon, tone, disabledReason, title, loading, run: act } = action;

	const trigger = () => (asks(action) ? setConfirming(true) : run(() => act({})));

	useRegisterActions(group === undefined ? [] : [{ id, label, icon, group, disabledReason, run: trigger }]);

	const button = (onClick?: () => void) => (
		<Button
			variant="subtle"
			size="xs"
			color={failure ? "danger" : tone}
			leftSection={icon}
			loading={loading || pending}
			onClick={onClick}
			{...getStyles("action")}
		>
			{label}
		</Button>
	);

	if (asks(action)) {
		return (
			<ConfirmAction
				{...confirmProps(action)}
				opened={confirming}
				onOpen={() => setConfirming(true)}
				onClose={() => setConfirming(false)}
				title={title}
				disabledReason={disabledReason}
				errorMessage={errorMessage}
			>
				{button()}
			</ConfirmAction>
		);
	}

	if (disabledReason) {
		return <PermissionGate disabledReason={disabledReason}>{button()}</PermissionGate>;
	}

	return (
		<>
			<Tooltip label={failure} color="danger" disabled={!failure}>
				{button(trigger)}
			</Tooltip>
			{failure && <VisuallyHidden role="alert">{failure}</VisuallyHidden>}
		</>
	);
}

const isAction = (action: BulkAction | false | null | undefined): action is BulkAction => Boolean(action);

export const SelectionBar = factory<SelectionBarFactory>((_props) => {
	"use memo";

	const props = useProps("SelectionBar", defaultProps, _props);
	const {
		selection,
		actions,
		children,
		countLabel,
		selectAllLabel,
		clearLabel,
		undoLabel,
		errorMessage,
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
		classes,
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
	const undoable = useUndoable({ undoLabel, errorMessage });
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
			{actions
				?.filter(isAction)
				.map(undoable)
				.map((action) => (
					<BulkButton
						key={action.label}
						action={action}
						group={selection.count > 0 ? label : undefined}
						errorMessage={errorMessage}
						getStyles={getStyles}
					/>
				))}
			{children}
			<ActionBar.CloseButton aria-label={clearLabel} {...getStyles("closeButton")} />
		</ActionBar>
	);
});

SelectionBar.classes = classes;
SelectionBar.displayName = "mantine-blocks/SelectionBar";
