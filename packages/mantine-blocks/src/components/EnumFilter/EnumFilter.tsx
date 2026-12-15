import {
	Checkbox,
	type Factory,
	factory,
	MultiSelect,
	Stack,
	type StackProps,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import clsx from "clsx";
import { use, useState } from "react";
import {
	ChecklistContext,
	ChipDropdown,
	emptyOperatorLabels,
	type FilterProps,
	FilterShell,
	type FilterStylesNames,
	filterDefaults,
	OperatorMenu,
	operatorSection,
	useOperatorMenu,
} from "../../shared/filterShell";
import { optionValue, textOptions } from "../../shared/options";
import classes from "./EnumFilter.module.css";

type EnumOperator = "isAnyOf" | "isNoneOf" | "isEmpty" | "isNotEmpty";

type OptionValue = string | number;

export interface EnumFilterProps extends FilterProps, Omit<StylesApiProps<EnumFilterFactory>, "variant"> {
	/** The choices. A number stays a number in the condition. */
	options: { value: OptionValue; label: string }[];
	/** @default ["isAnyOf", "isNoneOf"] */
	operators?: EnumOperator[];
	/** @default { isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" } */
	operatorLabels?: Record<EnumOperator, string>;
	placeholder?: string;
	__staticSelector?: string;
}

export type EnumFilterFactory = Factory<{
	props: EnumFilterProps;
	stylesNames: FilterStylesNames;
}>;

interface ChecklistProps extends Pick<StackProps, "className" | "style"> {
	label: string;
	options: EnumFilterProps["options"];
	value: OptionValue[];
	onChange: (value: OptionValue[]) => void;
}

const has = (value: OptionValue[], item: OptionValue) => value.some((candidate) => String(candidate) === String(item));

function OptionChecklist({ label, options, value, onChange, ...others }: ChecklistProps) {
	return (
		<Stack gap="xs" role="group" aria-label={label} {...others}>
			{options.map((option) => (
				<Checkbox
					key={option.value}
					checked={has(value, option.value)}
					onChange={(event) =>
						onChange(
							event.currentTarget.checked
								? [...value, option.value]
								: value.filter((item) => String(item) !== String(option.value)),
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
	operatorLabels: { isAnyOf: "is", isNoneOf: "is not", ...emptyOperatorLabels },
} satisfies Partial<EnumFilterProps>;

export const EnumFilter = factory<EnumFilterFactory>((_props) => {
	"use memo";

	const props = useProps("EnumFilter", defaultProps, _props);
	const {
		field,
		label,
		variant,
		clearLabel,
		operatorLabel,
		options,
		operators,
		operatorLabels,
		placeholder,
		__staticSelector,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<EnumFilterFactory>({
		name: ["EnumFilter", __staticSelector],
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [search, setSearch] = useState("");

	const { condition, setCondition, operator, menu } = useOperatorMenu(field, {
		operators,
		operatorLabels,
		operatorLabel,
	});
	const value = Array.isArray(condition?.value) ? (condition.value as OptionValue[]) : [];

	const names = options.filter((option) => has(value, option.value)).map((option) => option.label);

	const listed = use(ChecklistContext) && variant === "field";

	const setValue = (next: OptionValue[]) => setCondition({ field, operator, value: next });

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			menu={menu}
			chipValue={
				<ChipDropdown label={label} text={names.join(", ")} getStyles={getStyles}>
					<OptionChecklist label={label} options={options} value={value} onChange={setValue} />
				</ChipDropdown>
			}
			labelSection={
				listed && operators.length > 1 && <OperatorMenu {...menu} w="auto" size="xs" {...getStyles("operator")} />
			}
			getStyles={getStyles}
		>
			{listed ? (
				<OptionChecklist label={label} options={options} value={value} onChange={setValue} {...getStyles("value")} />
			) : (
				<MultiSelect
					aria-label={label}
					placeholder={value.length === 0 ? placeholder : undefined}
					classNames={
						value.length === 0 && placeholder
							? undefined
							: { inputField: clsx(classes.search, search && classes.typed) }
					}
					onSearchChange={setSearch}
					data={textOptions(options)}
					value={value.map(String)}
					onChange={(next) => setValue(next.map((text) => optionValue(options, text)))}
					searchable
					comboboxProps={{ withinPortal: false }}
					{...operatorSection(menu, getStyles)}
					{...getStyles("value")}
				/>
			)}
		</FilterShell>
	);
});

EnumFilter.displayName = "mantine-blocks/EnumFilter";
