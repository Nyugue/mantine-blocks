import { Checkbox, type Factory, factory, MultiSelect, Stack, useProps } from "@mantine/core";
import { use } from "react";
import {
	ChecklistContext,
	ChipDropdown,
	chipOperator,
	type FilterProps,
	FilterShell,
	filterDefaults,
	OperatorMenu,
	operatorSection,
	useOperatorMenu,
} from "../../shared/filterShell";
import classes from "./EnumFilter.module.css";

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

interface ChecklistProps {
	label: string;
	options: EnumFilterProps["options"];
	value: string[];
	onChange: (value: string[]) => void;
}

function OptionChecklist({ label, options, value, onChange }: ChecklistProps) {
	return (
		<Stack gap="xs" role="group" aria-label={label}>
			{options.map((option) => (
				<Checkbox
					key={option.value}
					checked={value.includes(option.value)}
					onChange={(event) =>
						onChange(
							event.currentTarget.checked ? [...value, option.value] : value.filter((item) => item !== option.value),
						)
					}
					label={option.label}
				/>
			))}
		</Stack>
	);
}

const defaultProps = {
	...filterDefaults,
	operators: ["isAnyOf", "isNoneOf"],
	operatorLabels: { isAnyOf: "is", isNoneOf: "is not" },
} satisfies Partial<EnumFilterProps>;

export const EnumFilter = factory<EnumFilterFactory>((_props) => {
	"use memo";

	const { field, label, variant, clearLabel, operatorLabel, options, operators, operatorLabels, placeholder } =
		useProps("EnumFilter", defaultProps, _props);

	const { condition, setCondition, operator, menu } = useOperatorMenu(field, {
		operators,
		operatorLabels,
		operatorLabel,
	});
	const value = Array.isArray(condition?.value) ? (condition.value as string[]) : [];

	const names = options.filter((option) => value.includes(option.value)).map((option) => option.label);

	const listed = use(ChecklistContext) && variant === "field";

	const setValue = (next: string[]) => setCondition({ field, operator, value: next });

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			chipOperator={chipOperator(menu)}
			chipValue={
				<ChipDropdown label={label} text={names.join(", ")}>
					<OptionChecklist label={label} options={options} value={value} onChange={setValue} />
				</ChipDropdown>
			}
			labelSection={listed && operators.length > 1 && <OperatorMenu {...menu} w="auto" size="xs" />}
		>
			{listed ? (
				<OptionChecklist label={label} options={options} value={value} onChange={setValue} />
			) : (
				<MultiSelect
					aria-label={label}
					placeholder={value.length === 0 ? placeholder : undefined}
					classNames={value.length === 0 && placeholder ? undefined : { inputField: classes.search }}
					data={options}
					value={value}
					onChange={setValue}
					searchable
					comboboxProps={{ withinPortal: false }}
					{...operatorSection(menu)}
				/>
			)}
		</FilterShell>
	);
});

EnumFilter.displayName = "mantine-blocks/EnumFilter";
