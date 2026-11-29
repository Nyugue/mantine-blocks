import { type Factory, factory, SegmentedControl, useProps } from "@mantine/core";
import { use } from "react";
import {
	AddedChipContext,
	type FilterProps,
	FilterShell,
	filterDefaults,
	OperatorMenu,
} from "../../shared/filterShell";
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

	const added = use(AddedChipContext) !== null;

	const choose = (next: string) =>
		setCondition(next === "isTrue" || next === "isFalse" ? { field, operator: next } : undefined);

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			chipValue={
				<OperatorMenu
					label={label}
					operators={["", "isTrue", "isFalse"]}
					labels={{ "": anyLabel, isTrue: yesLabel, isFalse: noLabel }}
					value={operator}
					onChange={choose}
					place="chipValue"
					size="xs"
					w="auto"
					autoFocus={added}
				/>
			}
		>
			<div>
				<SegmentedControl
					aria-label={label}
					data={[
						{ value: "", label: anyLabel },
						{ value: "isTrue", label: yesLabel },
						{ value: "isFalse", label: noLabel },
					]}
					value={operator}
					onChange={choose}
				/>
			</div>
		</FilterShell>
	);
});

BooleanFilter.displayName = "mantine-blocks/BooleanFilter";
