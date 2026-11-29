import { type Factory, factory, Group, MultiSelect, useProps } from "@mantine/core";
import {
	type FilterProps,
	FilterShell,
	filterDefaults,
	OperatorSelect,
	useFilterOperator,
} from "../../shared/filterShell";
import { useFieldCondition } from "../FilterScope/FilterScope";

type EnumOperator = "isAnyOf" | "isNoneOf";

export interface EnumFilterProps extends FilterProps {
	options: { value: string; label: string }[];
	/** @default ["isAnyOf", "isNoneOf"] */
	operators?: EnumOperator[];
	/** @default { isAnyOf: "is", isNoneOf: "is not" } */
	operatorLabels?: Record<EnumOperator, string>;
	placeholder?: string;
}

export type EnumFilterFactory = Factory<{
	props: EnumFilterProps;
}>;

const defaultProps = {
	...filterDefaults,
	operators: ["isAnyOf", "isNoneOf"],
	operatorLabels: { isAnyOf: "is", isNoneOf: "is not" },
} satisfies Partial<EnumFilterProps>;

export const EnumFilter = factory<EnumFilterFactory>((_props) => {
	const { field, label, variant, clearLabel, operatorLabel, options, operators, operatorLabels, placeholder } =
		useProps("EnumFilter", defaultProps, _props);

	const [condition, setCondition] = useFieldCondition(field);
	const [operator, setOperator] = useFilterOperator(condition, operators);
	const value = Array.isArray(condition?.value) ? (condition.value as string[]) : [];

	const names = options.filter((option) => value.includes(option.value)).map((option) => option.label);

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			summary={names.length > 0 && `${label} ${operatorLabels[operator]} ${names.join(", ")}`}
			onClear={() => setCondition(undefined)}
		>
			<Group gap="xs" wrap="nowrap" align="flex-start">
				<OperatorSelect
					label={operatorLabel}
					operators={operators}
					value={operator}
					labels={operatorLabels}
					onChange={(next) => {
						setOperator(next);
						setCondition({ field, operator: next, value });
					}}
				/>
				<MultiSelect
					aria-label={label}
					placeholder={value.length === 0 ? placeholder : undefined}
					data={options}
					value={value}
					onChange={(next) => setCondition({ field, operator, value: next })}
					searchable
					comboboxProps={{ withinPortal: false }}
					flex={1}
				/>
			</Group>
		</FilterShell>
	);
});

EnumFilter.displayName = "mantine-blocks/EnumFilter";
