import { Group, Input, type NativeSelectProps, Popover, UnstyledButton } from "@mantine/core";
import { IconLock, IconX } from "@tabler/icons-react";
import { createContext, type ReactNode, use, useState } from "react";
import type { FilterOperator, FilterValue } from "../core/filters";
import { ConditionSlotContext, useFieldCondition } from "./filterScope";
import classes from "./filterShell.module.css";
import { SectionSelect } from "./SectionSelect";

export const AddedChipContext = createContext<(() => void) | null>(null);

export const ChecklistContext = createContext(false);

export const LockedChipContext = createContext<string | null>(null);

export const booleanLabelDefaults = { anyLabel: "Any", yesLabel: "Yes", noLabel: "No" };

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

export const filterDefaults = {
	variant: "field",
	clearLabel: "Clear",
	operatorLabel: "Condition",
} satisfies Partial<FilterProps>;

interface FilterShellProps extends Required<Pick<FilterProps, "label" | "variant" | "clearLabel">> {
	onClear: () => void;
	/** The chip's operator menu, from `chipOperator` */
	chipOperator?: ReactNode;
	/** The chip's value, edited in place */
	chipValue: ReactNode;
	/** At the end of the field's label line */
	labelSection?: ReactNode;
	children: ReactNode;
}

export function FilterShell({
	label,
	variant,
	clearLabel,
	onClear,
	chipOperator,
	chipValue,
	labelSection,
	children,
}: FilterShellProps) {
	const onAddedDone = use(AddedChipContext);
	const lockedLabel = use(LockedChipContext);

	if (use(ConditionSlotContext)) return children;

	if (variant === "field") {
		return (
			<Input.Wrapper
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
				labelProps={labelSection ? { w: "100%" } : undefined}
				labelElement="div"
			>
				{children}
			</Input.Wrapper>
		);
	}

	return (
		<fieldset
			aria-label={label}
			className={classes.chip}
			disabled={lockedLabel !== null}
			onBlur={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget)) onAddedDone?.();
			}}
		>
			<span className={classes.chipLabel}>{label}</span>
			{chipOperator}
			{chipValue}
			{lockedLabel === null ? (
				<UnstyledButton
					className={`${classes.chipButton} ${classes.chipClear}`}
					aria-label={clearLabel}
					onClick={onClear}
				>
					<IconX size="1em" aria-hidden />
				</UnstyledButton>
			) : (
				<span className={classes.chipLock}>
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
		root: classes.fill,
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
}: OperatorMenuProps<Operator> & { place?: keyof typeof menuClassNames } & Omit<
		NativeSelectProps,
		keyof OperatorMenuProps<Operator>
	>) {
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

export function operatorSection<Operator extends string>({
	after,
	...menu
}: OperatorMenuProps<Operator> & { after?: string }) {
	if (menu.operators.length < 2) return {};

	const longest = Math.max(...menu.operators.map((operator) => menu.labels[operator].length));
	const menuWidth = `${Math.max(longest, 2)}ch + var(--input-height) * 2 / 3`;
	const afterWidth = after ? ` + ${after.length}ch + var(--mantine-spacing-xs)` : "";

	return {
		leftSection: (
			<Group gap="xs" wrap="nowrap" w="100%" h="100%" fz="var(--input-fz)">
				<OperatorMenu {...menu} place="section" w={`calc(${menuWidth})`} flex="none" />
				{after}
			</Group>
		),
		leftSectionWidth: `calc(${menuWidth} + var(--mantine-spacing-xs)${afterWidth})`,
		leftSectionPointerEvents: "all" as const,
	};
}

export function chipOperator<Operator extends string>(menu: OperatorMenuProps<Operator>) {
	return menu.operators.length > 1 && <OperatorMenu {...menu} place="chip" size="xs" w="auto" />;
}

export function ChipDropdown({ label, text, children }: { label: string; text: ReactNode; children: ReactNode }) {
	const added = use(AddedChipContext) !== null;

	return (
		<Popover position="bottom-start" shadow="md" trapFocus withinPortal={false} defaultOpened={added}>
			<Popover.Target>
				<UnstyledButton className={`${classes.chipButton} ${classes.chipValue}`} aria-label={text ? undefined : label}>
					{text || "…"}
				</UnstyledButton>
			</Popover.Target>
			<Popover.Dropdown>{children}</Popover.Dropdown>
		</Popover>
	);
}

export function ChipRange({ children }: { children: ReactNode }) {
	return <span className={classes.chipRange}>{children}</span>;
}

export function useChipInput(text: string) {
	const added = use(AddedChipContext) !== null;

	return {
		variant: "unstyled" as const,
		size: "xs" as const,
		autoFocus: added,
		w: `calc(${Math.max(text.length, 3) + 1}ch + 2 * var(--mantine-spacing-xs))`,
		classNames: { root: classes.fill, wrapper: classes.fill, input: classes.chipInput },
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
	carry?: (operator: Operator) => FilterValue | undefined,
) {
	const [condition, setCondition] = useFieldCondition(field);
	const [picked, setPicked] = useState<Operator>();
	const operator = (condition?.operator as Operator | undefined) ?? picked ?? (operators[0] as Operator);

	const menu: OperatorMenuProps<Operator> = {
		label: operatorLabel,
		operators,
		value: operator,
		labels: operatorLabels,
		onChange: (next) => {
			setPicked(next);
			setCondition({ field, operator: next, value: carry ? carry(next) : condition?.value });
		},
	};

	return { condition, setCondition, operator, menu };
}
