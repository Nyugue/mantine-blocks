import { Group, Text } from "@mantine/core";
import type { ReactNode } from "react";
import { useFieldCondition } from "../components/FilterScope/FilterScope";
import type { FilterValue } from "../core/filters";
import {
	ChipRange,
	chipOperator,
	type FilterProps,
	FilterShell,
	filterDefaults,
	operatorSection,
	useChipInput,
	useFilterOperator,
} from "./filterShell";

export type NumberOperator = "is" | "greaterThan" | "lessThan" | "between";

export interface NumberFilterBaseProps extends FilterProps {
	/** @default ["is", "greaterThan", "lessThan", "between"] */
	operators?: NumberOperator[];
	/** @default { is: "=", greaterThan: ">", lessThan: "<", between: "↔" } */
	operatorLabels?: Record<NumberOperator, string>;
	/** Placeholder of a range's first field @default "Min" */
	minLabel?: string;
	/** Placeholder of a range's second field @default "Max" */
	maxLabel?: string;
}

export const numberFilterDefaults = {
	...filterDefaults,
	operators: ["is", "greaterThan", "lessThan", "between"],
	operatorLabels: { is: "=", greaterThan: ">", lessThan: "<", between: "↔" },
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
}: Required<NumberFilterBaseProps> & {
	input: (slot: NumberInputSlot) => ReactNode;
	format: (value: number) => string;
	/** After the operator, such as a currency symbol */
	sectionAfter?: string;
}) {
	const [condition, setCondition] = useFieldCondition(field);
	const [operator, setOperator] = useFilterOperator(condition, operators);

	const [min, max] = asRange(condition?.value);
	const single = typeof condition?.value === "number" ? condition.value : null;

	const changeOperator = (next: NumberOperator) => {
		setOperator(next);
		setCondition({ field, operator: next, value: next === "between" ? [single ?? min, max] : (single ?? min ?? max) });
	};

	const menu = { label: operatorLabel, operators, value: operator, labels: operatorLabels, onChange: changeOperator };
	const section = operatorSection({ ...menu, after: sectionAfter });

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
					props: chip ? minChip : section,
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
					props: chip ? maxChip : {},
					chip,
				})}
			</>
		) : (
			input({
				value: single,
				onChange: (next) => setCondition({ field, operator, value: next }),
				label,
				props: chip ? singleChip : section,
				chip,
			})
		);

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			chipOperator={chipOperator(menu)}
			chipValue={operator === "between" ? <ChipRange>{fields(true)}</ChipRange> : fields(true)}
		>
			{operator === "between" ? (
				<Group gap="xs" wrap="nowrap">
					{fields(false)}
				</Group>
			) : (
				fields(false)
			)}
		</FilterShell>
	);
}
