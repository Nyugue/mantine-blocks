import { type Factory, factory, TextInput, useProps } from "@mantine/core";
import type { ChangeEvent } from "react";
import {
	chipOperator,
	type FilterProps,
	FilterShell,
	filterDefaults,
	operatorSection,
	useChipInput,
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

	const menu = {
		label: operatorLabel,
		operators,
		value: operator,
		labels: operatorLabels,
		onChange: (next: TextOperator) => {
			setOperator(next);
			setCondition({ field, operator: next, value });
		},
	};

	const input = {
		"aria-label": label,
		placeholder,
		value,
		onChange: (event: ChangeEvent<HTMLInputElement>) =>
			setCondition({ field, operator, value: event.currentTarget.value }),
	};

	const chipInput = useChipInput(value || placeholder || "");

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			chipOperator={chipOperator(menu)}
			chipValue={<TextInput {...input} {...chipInput} />}
		>
			<TextInput {...input} {...operatorSection(menu)} />
		</FilterShell>
	);
});

TextFilter.displayName = "mantine-blocks/TextFilter";
