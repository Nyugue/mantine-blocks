import { type Factory, factory, SegmentedControl, useProps } from "@mantine/core";
import { type FilterProps, FilterShell, filterDefaults } from "../../shared/filterShell";
import { useFieldCondition } from "../FilterScope/FilterScope";

export interface BooleanFilterProps extends Omit<FilterProps, "operatorLabel"> {
	/** @default "Any" */
	anyLabel?: string;
	/** @default "Yes" */
	yesLabel?: string;
	/** @default "No" */
	noLabel?: string;
}

export type BooleanFilterFactory = Factory<{
	props: BooleanFilterProps;
}>;

const defaultProps = {
	...filterDefaults,
	anyLabel: "Any",
	yesLabel: "Yes",
	noLabel: "No",
} satisfies Partial<BooleanFilterProps>;

export const BooleanFilter = factory<BooleanFilterFactory>((_props) => {
	const { field, label, variant, clearLabel, anyLabel, yesLabel, noLabel } = useProps(
		"BooleanFilter",
		defaultProps,
		_props,
	);

	const [condition, setCondition] = useFieldCondition(field);
	const operator = condition?.operator === "isTrue" || condition?.operator === "isFalse" ? condition.operator : "";

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			summary={operator && `${label}: ${operator === "isTrue" ? yesLabel : noLabel}`}
			onClear={() => setCondition(undefined)}
		>
			<SegmentedControl
				aria-label={label}
				data={[
					{ value: "", label: anyLabel },
					{ value: "isTrue", label: yesLabel },
					{ value: "isFalse", label: noLabel },
				]}
				value={operator}
				onChange={(next) =>
					setCondition(next === "isTrue" || next === "isFalse" ? { field, operator: next } : undefined)
				}
			/>
		</FilterShell>
	);
});

BooleanFilter.displayName = "mantine-blocks/BooleanFilter";
