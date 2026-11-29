import { Group } from "@mantine/core";
import type { ReactNode } from "react";
import { useFieldCondition } from "../components/FilterScope/FilterScope";
import type { FilterValue } from "../core/filters";
import { type FilterProps, FilterShell, filterDefaults, OperatorSelect, useFilterOperator } from "./filterShell";

export type NumberOperator = "is" | "greaterThan" | "lessThan" | "between";

export interface NumberFilterBaseProps extends FilterProps {
	/** @default ["is", "greaterThan", "lessThan", "between"] */
	operators?: NumberOperator[];
	/** @default { is: "equals", greaterThan: "more than", lessThan: "less than", between: "between" } */
	operatorLabels?: Record<NumberOperator, string>;
	/** Placeholder of a range's first field @default "Min" */
	minLabel?: string;
	/** Placeholder of a range's second field @default "Max" */
	maxLabel?: string;
}

export const numberFilterDefaults = {
	...filterDefaults,
	operators: ["is", "greaterThan", "lessThan", "between"],
	operatorLabels: { is: "equals", greaterThan: "more than", lessThan: "less than", between: "between" },
	minLabel: "Min",
	maxLabel: "Max",
} satisfies Partial<NumberFilterBaseProps>;

type Range = [number | null, number | null];

const symbols = { is: "=", greaterThan: ">", lessThan: "<" };

const asRange = (value: FilterValue | undefined): Range =>
	Array.isArray(value) && value.length === 2 ? (value as Range) : [typeof value === "number" ? value : null, null];

export interface NumberInputSlot {
	value: number | null;
	onChange: (value: number | null) => void;
	label: string;
	placeholder?: string;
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
}: Required<NumberFilterBaseProps> & {
	input: (slot: NumberInputSlot) => ReactNode;
	format: (value: number) => string;
}) {
	const [condition, setCondition] = useFieldCondition(field);
	const [operator, setOperator] = useFilterOperator(condition, operators);

	const [min, max] = asRange(condition?.value);
	const single = typeof condition?.value === "number" ? condition.value : null;

	const range =
		min !== null && max !== null
			? `${format(min)} – ${format(max)}`
			: min !== null
				? `≥ ${format(min)}`
				: max !== null && `≤ ${format(max)}`;

	const summary =
		operator === "between"
			? range && `${label} ${range}`
			: single !== null && `${label} ${symbols[operator]} ${format(single)}`;

	const changeOperator = (next: NumberOperator) => {
		setOperator(next);
		setCondition({ field, operator: next, value: next === "between" ? [single ?? min, max] : (single ?? min ?? max) });
	};

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			summary={summary}
			onClear={() => setCondition(undefined)}
		>
			<Group gap="xs" wrap="nowrap">
				<OperatorSelect
					label={operatorLabel}
					operators={operators}
					value={operator}
					labels={operatorLabels}
					onChange={changeOperator}
				/>
				{operator === "between" ? (
					<>
						{input({
							value: min,
							onChange: (next) => setCondition({ field, operator, value: [next, max] }),
							label: `${label}, ${minLabel}`,
							placeholder: minLabel,
						})}
						{input({
							value: max,
							onChange: (next) => setCondition({ field, operator, value: [min, next] }),
							label: `${label}, ${maxLabel}`,
							placeholder: maxLabel,
						})}
					</>
				) : (
					input({ value: single, onChange: (next) => setCondition({ field, operator, value: next }), label })
				)}
			</Group>
		</FilterShell>
	);
}
