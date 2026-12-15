import { Group, Text } from "@mantine/core";
import type { ReactNode } from "react";
import type { FilterValue } from "../core/filters";
import {
	ChipRange,
	emptyOperatorLabels,
	type FilterGetStyles,
	type FilterProps,
	FilterShell,
	filterDefaults,
	operatorSection,
	useChipInput,
	useOperatorMenu,
} from "./filterShell";

export type NumberOperator = "is" | "greaterThan" | "lessThan" | "between" | "isEmpty" | "isNotEmpty";

export interface NumberFilterBaseProps extends FilterProps {
	/** @default ["is", "greaterThan", "lessThan", "between"] */
	operators?: NumberOperator[];
	/** @default { is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" } */
	operatorLabels?: Record<NumberOperator, string>;
	/** Placeholder of a range's first field, and part of its accessible name @default "Min" */
	minLabel?: string;
	/** Placeholder of a range's second field, and part of its accessible name @default "Max" */
	maxLabel?: string;
}

export const numberFilterDefaults = {
	...filterDefaults,
	operators: ["is", "greaterThan", "lessThan", "between"],
	operatorLabels: { is: "=", greaterThan: ">", lessThan: "<", between: "↔", ...emptyOperatorLabels },
	minLabel: "Min",
	maxLabel: "Max",
} satisfies Partial<NumberFilterBaseProps>;

type Range = [number | null, number | null];

const asRange = (value: FilterValue | undefined): Range =>
	Array.isArray(value) && value.length === 2 ? (value as Range) : [typeof value === "number" ? value : null, null];

export interface NumberInputSlot {
	value: number | null;
	onChange: (value: number | null) => void;
	label: string;
	placeholder?: string;
	/** Spread on the input: the operator section in a field, the chip's look in a chip */
	props: object;
	chip: boolean;
}

function carryNumber(next: NumberOperator, value: FilterValue | undefined): FilterValue {
	const [min, max] = asRange(value);
	const single = typeof value === "number" ? value : null;

	return next === "between" ? [single ?? min, max] : (single ?? min ?? max);
}

export function NumberLikeFilter({
	field,
	label,
	variant,
	clearLabel,
	operatorLabel,
	operators,
	operatorLabels,
	minLabel,
	maxLabel,
	input,
	format,
	sectionAfter,
	getStyles,
}: Required<NumberFilterBaseProps> & {
	input: (slot: NumberInputSlot) => ReactNode;
	format: (value: number) => string;
	/** After the operator, such as a currency symbol */
	sectionAfter?: string;
	getStyles: FilterGetStyles;
}) {
	const { condition, setCondition, operator, menu } = useOperatorMenu(
		field,
		{ operators, operatorLabels, operatorLabel },
		carryNumber,
	);

	const [min, max] = asRange(condition?.value);
	const single = typeof condition?.value === "number" ? condition.value : null;

	const section = operatorSection({ ...menu, after: sectionAfter }, getStyles);

	const singleChip = useChipInput(single === null ? "" : format(single));
	const minChip = useChipInput(min === null ? minLabel : format(min));
	const maxChip = { ...useChipInput(max === null ? maxLabel : format(max)), autoFocus: false };

	const fields = (chip: boolean) =>
		operator === "between" ? (
			<>
				{input({
					value: min,
					onChange: (next) => setCondition({ field, operator, value: [next, max] }),
					label: `${label}, ${minLabel}`,
					placeholder: minLabel,
					props: { ...(chip ? minChip : section), ...getStyles("value") },
					chip,
				})}
				<Text span c="dimmed" aria-hidden>
					–
				</Text>
				{input({
					value: max,
					onChange: (next) => setCondition({ field, operator, value: [min, next] }),
					label: `${label}, ${maxLabel}`,
					placeholder: maxLabel,
					props: { ...(chip ? maxChip : {}), ...getStyles("value") },
					chip,
				})}
			</>
		) : (
			input({
				value: single,
				onChange: (next) => setCondition({ field, operator, value: next }),
				label,
				props: { ...(chip ? singleChip : section), ...getStyles("value") },
				chip,
			})
		);

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			menu={menu}
			chipValue={operator === "between" ? <ChipRange getStyles={getStyles}>{fields(true)}</ChipRange> : fields(true)}
			getStyles={getStyles}
		>
			{operator === "between" ? (
				<Group gap="xs" wrap="nowrap" {...getStyles("range")}>
					{fields(false)}
				</Group>
			) : (
				fields(false)
			)}
		</FilterShell>
	);
}
