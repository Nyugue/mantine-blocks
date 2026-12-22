import {
	Checkbox,
	type Factory,
	factory,
	MultiSelect,
	Stack,
	type StackProps,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { use } from "react";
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
import { ListScrollArea, ListSearchInput, MoreValues, maxDisplayedValues, useListSearch } from "../../shared/longLists";
import { optionValue, textOptions } from "../../shared/options";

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
	/** Placeholder and accessible name of the search over more than 7 options @default "Search" */
	searchPlaceholder?: string;
	/** Shown when the search matches no option @default "No option matches" */
	nothingFoundLabel?: string;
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
	searchPlaceholder: string;
	nothingFoundLabel: string;
}

const has = (value: OptionValue[], item: OptionValue) => value.some((candidate) => String(candidate) === String(item));

function OptionChecklist({
	label,
	options,
	value,
	onChange,
	searchPlaceholder,
	nothingFoundLabel,
	...others
}: ChecklistProps) {
	const search = useListSearch(options, (option) => option.label);

	return (
		<Stack gap="xs" {...others}>
			{search.searchable && (
				<ListSearchInput label={searchPlaceholder} value={search.query} onChange={search.setQuery} />
			)}

			<ListScrollArea scrollable={search.searchable}>
				<Stack gap="xs" role="group" aria-label={label}>
					{search.matching.map((option) => (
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
			</ListScrollArea>

			{search.matching.length === 0 && (
				<Text size="sm" c="dimmed">
					{nothingFoundLabel}
				</Text>
			)}
		</Stack>
	);
}

const defaultProps = {
	...filterDefaults,
	operators: ["isAnyOf", "isNoneOf"],
	operatorLabels: { isAnyOf: "is", isNoneOf: "is not", ...emptyOperatorLabels },
	searchPlaceholder: "Search",
	nothingFoundLabel: "No option matches",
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
		searchPlaceholder,
		nothingFoundLabel,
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

	const { condition, setCondition, operator, menu } = useOperatorMenu(field, {
		operators,
		operatorLabels,
		operatorLabel,
	});
	const value = Array.isArray(condition?.value) ? (condition.value as OptionValue[]) : [];

	const names = options.filter((option) => has(value, option.value)).map((option) => option.label);
	const nameOf = (item: OptionValue) =>
		options.find((option) => String(option.value) === String(item))?.label ?? String(item);

	const listed = use(ChecklistContext) && variant === "field";

	const setValue = (next: OptionValue[]) => setCondition({ field, operator, value: next });

	const checklist = { label, options, value, onChange: setValue, searchPlaceholder, nothingFoundLabel };

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setCondition(undefined)}
			menu={menu}
			chipValue={
				<ChipDropdown label={label} text={names.join(", ")} getStyles={getStyles}>
					<OptionChecklist {...checklist} />
				</ChipDropdown>
			}
			labelSection={
				listed && operators.length > 1 && <OperatorMenu {...menu} w="auto" size="xs" {...getStyles("operator")} />
			}
			getStyles={getStyles}
		>
			{listed ? (
				<OptionChecklist {...checklist} {...getStyles("value")} />
			) : (
				<MultiSelect
					aria-label={label}
					placeholder={value.length === 0 ? placeholder : undefined}
					data={textOptions(options)}
					value={value.map(String)}
					onChange={(next) => setValue(next.map((text) => optionValue(options, text)))}
					searchable
					maxDisplayedValues={maxDisplayedValues}
					maxDisplayedValuesContent={<MoreValues names={value.slice(maxDisplayedValues).map(nameOf)} />}
					comboboxProps={{ withinPortal: false }}
					{...operatorSection(menu, getStyles)}
					{...getStyles("value")}
				/>
			)}
		</FilterShell>
	);
});

EnumFilter.displayName = "mantine-blocks/EnumFilter";
