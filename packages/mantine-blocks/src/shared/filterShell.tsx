import {
	type Factory,
	type GetStylesApi,
	Group,
	Input,
	NativeSelect,
	type NativeSelectProps,
	Popover,
	Tooltip,
	UnstyledButton,
} from "@mantine/core";
import { IconLock, IconX } from "@tabler/icons-react";
import { createContext, type ReactNode, type SyntheticEvent, use, useState } from "react";
import type { FilterOperator, FilterValue } from "../core/filters";
import { ConditionSlotContext, useFieldCondition } from "./filterScope";
import classes from "./filterShell.module.css";
import { SectionSelect } from "./SectionSelect";

export const AddedChipContext = createContext<(() => void) | null>(null);

export const ChecklistContext = createContext(false);

export const LockedChipContext = createContext<string | null>(null);

export const booleanLabelDefaults = { anyLabel: "Any", yesLabel: "Yes", noLabel: "No" };

export const emptyOperatorLabels = { isEmpty: "is empty", isNotEmpty: "is not empty" };

const takesValue = (operator: string) => operator !== "isEmpty" && operator !== "isNotEmpty";

export interface FilterProps {
	/** The record field it filters, such as "status" or "customer.region" */
	field: string;
	label: string;
	/** A labelled field for a toolbar or a sidebar, or a chip whose parts edit in place, as in a FilterBar @default "field" */
	variant?: "field" | "chip";
	/** Accessible name of the clear button @default "Clear" */
	clearLabel?: string;
	/** Accessible name of the operator menu @default "Condition" */
	operatorLabel?: string;
}

export type FilterStylesNames = "root" | "label" | "operator" | "value" | "range" | "clear" | "lock";

export type FilterGetStyles = GetStylesApi<Factory<{ props: FilterProps; stylesNames: FilterStylesNames }>>;

export const filterDefaults = {
	variant: "field",
	clearLabel: "Clear",
	operatorLabel: "Condition",
} satisfies Partial<FilterProps>;

interface FilterShellProps<Operator extends string>
	extends Required<Pick<FilterProps, "label" | "variant" | "clearLabel">> {
	onClear: () => void;
	/** The operator menu, from `useOperatorMenu`. An operator such as `isEmpty` shows it in place of the value. */
	menu?: OperatorMenuProps<Operator>;
	/** The chip's value, edited in place */
	chipValue: ReactNode;
	/** At the end of the field's label line */
	labelSection?: ReactNode;
	getStyles: FilterGetStyles;
	children: ReactNode;
}

export function FilterShell<Operator extends string>({
	label,
	variant,
	clearLabel,
	onClear,
	menu,
	chipValue,
	labelSection,
	getStyles,
	children,
}: FilterShellProps<Operator>) {
	const onAddedDone = use(AddedChipContext);
	const lockedLabel = use(LockedChipContext);
	const slot = use(ConditionSlotContext);

	const labelTooltip = useCutTooltip(label);

	const valued = menu === undefined || takesValue(menu.value);
	const input = valued
		? children
		: !labelSection && menu && <OperatorMenu {...menu} place="field" {...getStyles("operator")} />;

	if (slot) {
		return valued ? children : menu && <OperatorMenu {...menu} place="field" {...getStyles("operator")} />;
	}

	if (variant === "field") {
		return (
			<Input.Wrapper
				{...getStyles("root")}
				label={
					labelSection ? (
						<Group justify="space-between" wrap="nowrap">
							{label}
							{labelSection}
						</Group>
					) : (
						label
					)
				}
				labelProps={{ ...getStyles("label"), w: labelSection ? "100%" : undefined }}
				labelElement="div"
			>
				{input}
			</Input.Wrapper>
		);
	}

	return (
		<fieldset
			aria-label={label}
			{...getStyles("root", { className: classes.chip })}
			disabled={lockedLabel !== null}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) {
					onAddedDone?.();
				}
			}}
		>
			<Tooltip {...labelTooltip.tooltip}>
				<span {...getStyles("label", { className: classes.chipLabel })} {...labelTooltip.handlers}>
					{label}
				</span>
			</Tooltip>
			{menu && chipOperator(menu, getStyles)}
			{valued && chipValue}
			{lockedLabel === null ? (
				<UnstyledButton
					{...getStyles("clear", { className: `${classes.chipButton} ${classes.chipClear}` })}
					aria-label={clearLabel}
					onClick={onClear}
				>
					<IconX size="1em" aria-hidden />
				</UnstyledButton>
			) : (
				<span {...getStyles("lock", { className: classes.chipLock })}>
					<IconLock size="1em" role="img" aria-label={lockedLabel} />
				</span>
			)}
		</fieldset>
	);
}

interface OperatorMenuProps<Operator extends string> {
	operators: readonly Operator[];
	value: Operator;
	labels: Record<Operator, string>;
	label: string;
	onChange: (operator: Operator) => void;
}

const menuClassNames = {
	label: { input: classes.operator },
	section: { root: classes.fill, wrapper: classes.fill, input: `${classes.operator} ${classes.section}` },
	chip: { root: classes.fill, wrapper: classes.fill, input: `${classes.operator} ${classes.chipSelect}` },
	chipValue: {
		root: `${classes.fill} ${classes.chipField}`,
		wrapper: classes.fill,
		input: `${classes.operator} ${classes.chipSelect} ${classes.chipValue}`,
	},
};

export function OperatorMenu<Operator extends string>({
	operators,
	value,
	labels,
	label,
	onChange,
	place = "label",
	...others
}: OperatorMenuProps<Operator> & { place?: keyof typeof menuClassNames | "field" } & Omit<
		NativeSelectProps,
		keyof OperatorMenuProps<Operator>
	>) {
	if (place === "field") {
		return (
			<NativeSelect
				aria-label={label}
				data={operators.map((operator) => ({ value: operator, label: labels[operator] }))}
				value={value}
				onChange={(event) => onChange(event.currentTarget.value as Operator)}
				{...others}
			/>
		);
	}

	return (
		<SectionSelect
			aria-label={label}
			data={operators.map((operator) => ({ value: operator, label: labels[operator] }))}
			value={value}
			onChange={(event) => onChange(event.currentTarget.value as Operator)}
			rightSection={<span />}
			rightSectionWidth={0}
			classNames={menuClassNames[place]}
			{...others}
		/>
	);
}

export function operatorSection<Operator extends string>(
	{ after, ...menu }: OperatorMenuProps<Operator> & { after?: string },
	getStyles: FilterGetStyles,
) {
	if (menu.operators.length < 2) {
		return {};
	}

	const longest = Math.max(...menu.operators.filter(takesValue).map((operator) => menu.labels[operator].length));
	const menuWidth = `${Math.max(longest, 2)}ch + var(--input-height) * 2 / 3`;
	const afterWidth = after ? ` + ${after.length}ch + var(--mantine-spacing-xs)` : "";

	return {
		leftSection: (
			<Group gap="xs" wrap="nowrap" w="100%" h="100%" fz="var(--input-fz)">
				<OperatorMenu {...menu} place="section" w={`calc(${menuWidth})`} flex="none" {...getStyles("operator")} />
				{after}
			</Group>
		),
		leftSectionWidth: `calc(${menuWidth} + var(--mantine-spacing-xs)${afterWidth})`,
		leftSectionPointerEvents: "all" as const,
	};
}

export function chipOperator<Operator extends string>(menu: OperatorMenuProps<Operator>, getStyles: FilterGetStyles) {
	return (
		menu.operators.length > 1 && <OperatorMenu {...menu} place="chip" size="xs" w="auto" {...getStyles("operator")} />
	);
}

/** Shows a chip's whole label or value in a tooltip while it is cut short and pointed at or focused */
function useCutTooltip(text: string) {
	const [opened, setOpened] = useState(false);

	const show = (event: SyntheticEvent<HTMLElement>) => {
		const element = event.currentTarget.querySelector<HTMLElement>(`.${classes.chipText}`) ?? event.currentTarget;

		setOpened(element.scrollWidth > element.clientWidth);
	};

	const hide = () => setOpened(false);

	return {
		tooltip: { label: text, opened, multiline: true, maw: 360, withArrow: true, style: { wordBreak: "break-word" } },
		handlers: { onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide },
	} as const;
}

export function ChipDropdown({
	label,
	text,
	getStyles,
	children,
}: {
	label: string;
	text: string;
	getStyles: FilterGetStyles;
	children: ReactNode;
}) {
	const added = use(AddedChipContext) !== null;

	const { tooltip, handlers } = useCutTooltip(text);

	return (
		<Popover position="bottom-start" shadow="md" trapFocus withinPortal={false} defaultOpened={added}>
			<Popover.Target>
				<UnstyledButton
					{...getStyles("value", { className: `${classes.chipButton} ${classes.chipValue} ${classes.chipField}` })}
					aria-label={text ? undefined : label}
					{...handlers}
				>
					<Tooltip {...tooltip}>
						<span className={classes.chipText}>{text || "…"}</span>
					</Tooltip>
				</UnstyledButton>
			</Popover.Target>
			<Popover.Dropdown>{children}</Popover.Dropdown>
		</Popover>
	);
}

export function ChipRange({ getStyles, children }: { getStyles: FilterGetStyles; children: ReactNode }) {
	return <span {...getStyles("range", { className: `${classes.chipRange} ${classes.chipField}` })}>{children}</span>;
}

export function useChipInput(text: string) {
	const added = use(AddedChipContext) !== null;

	const { tooltip, handlers } = useCutTooltip(text);

	return {
		variant: "unstyled" as const,
		size: "xs" as const,
		autoFocus: added,
		w: `calc(${Math.max(text.length, 3) + 1}ch + 2 * var(--mantine-spacing-xs))`,
		classNames: { root: `${classes.fill} ${classes.chipField}`, wrapper: classes.fill, input: classes.chipInput },
		inputContainer: (input: ReactNode) => <Tooltip {...tooltip}>{input}</Tooltip>,
		...handlers,
	};
}

/** The field's condition, and the operator menu that edits it. `carry` gives the value to keep when the operator changes. */
export function useOperatorMenu<Operator extends FilterOperator>(
	field: string,
	{
		operators,
		operatorLabels,
		operatorLabel,
	}: { operators: readonly Operator[]; operatorLabels: Record<Operator, string>; operatorLabel: string },
	carry?: (operator: Operator, value: FilterValue | undefined) => FilterValue | undefined,
) {
	const [picked, setPicked] = useState<Operator>();

	const [condition, setCondition] = useFieldCondition(field);
	const operator = (condition?.operator as Operator | undefined) ?? picked ?? (operators[0] as Operator);

	const menu: OperatorMenuProps<Operator> = {
		label: operatorLabel,
		operators,
		value: operator,
		labels: operatorLabels,
		onChange: (next) => {
			setPicked(next);
			setCondition(
				takesValue(next)
					? { field, operator: next, value: carry ? carry(next, condition?.value) : condition?.value }
					: { field, operator: next },
			);
		},
	};

	return { condition, setCondition, operator, menu };
}
