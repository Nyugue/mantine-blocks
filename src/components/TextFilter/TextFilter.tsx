import { type Factory, factory, Group, TextInput, useProps } from "@mantine/core";
import {
	type FilterProps,
	FilterShell,
	filterDefaults,
	OperatorSelect,
	useFilterOperator,
} from "../../shared/filterShell";
import { useFieldCondition } from "../FilterScope/FilterScope";

type TextOperator = "contains" | "is" | "isNot";

export interface TextFilterProps extends FilterProps {
	/** @default ["contains", "is", "isNot"] */
	operators?: TextOperator[];
	/** @default { contains: "contains", is: "is", isNot: "is not" } */
	operatorLabels?: Record<TextOperator, string>;
	placeholder?: string;
}

export type TextFilterFactory = Factory<{
	props: TextFilterProps;
}>;

const defaultProps = {
	...filterDefaults,
	operators: ["contains", "is", "isNot"],
	operatorLabels: { contains: "contains", is: "is", isNot: "is not" },
} satisfies Partial<TextFilterProps>;

export const TextFilter = factory<TextFilterFactory>((_props) => {
	const { field, label, variant, clearLabel, operatorLabel, operators, operatorLabels, placeholder } = useProps(
		"TextFilter",
		defaultProps,
		_props,
	);

	const [condition, setCondition] = useFieldCondition(field);
	const [operator, setOperator] = useFilterOperator(condition, operators);
	const value = typeof condition?.value === "string" ? condition.value : "";

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			summary={value && `${label} ${operatorLabels[operator]} "${value}"`}
			onClear={() => setCondition(undefined)}
		>
			<Group gap="xs" wrap="nowrap">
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
				<TextInput
					aria-label={label}
					placeholder={placeholder}
					value={value}
					onChange={(event) => setCondition({ field, operator, value: event.currentTarget.value })}
					flex={1}
				/>
			</Group>
		</FilterShell>
	);
});

TextFilter.displayName = "mantine-blocks/TextFilter";
