import { type Factory, factory, type StylesApiProps, useProps, useStyles } from "@mantine/core";
import type { DateRange } from "../../core/dateRange";
import {
	type DateRangePreset,
	type OpenRangeLabels,
	openRangeLabels,
	useDateRangePresets,
	useDateRangeText,
} from "../../shared/dateRange";
import { useFieldCondition } from "../../shared/filterScope";
import {
	ChipDropdown,
	type FilterProps,
	FilterShell,
	type FilterStylesNames,
	filterDefaults,
} from "../../shared/filterShell";
import { DateRangeInput } from "../DateRangeInput/DateRangeInput";
import { DateRangePicker } from "../DateRangePicker/DateRangePicker";

export interface DateFilterProps
	extends Omit<FilterProps, "operatorLabel">,
		Omit<StylesApiProps<DateFilterFactory>, "variant">,
		OpenRangeLabels {
	/** @default Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year */
	presets?: DateRangePreset[];
	/** In the empty field @default "Any date" */
	placeholder?: string;
}

export type DateFilterFactory = Factory<{
	props: DateFilterProps;
	stylesNames: FilterStylesNames;
}>;

const defaultProps = {
	...filterDefaults,
	placeholder: "Any date",
	...openRangeLabels,
} satisfies Partial<DateFilterProps>;

export const DateFilter = factory<DateFilterFactory>((_props) => {
	"use memo";

	const props = useProps("DateFilter", defaultProps, _props);
	const {
		field,
		label,
		variant,
		clearLabel,
		presets: presetsProp,
		placeholder,
		sinceLabel,
		untilLabel,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<DateFilterFactory>({
		name: "DateFilter",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const presets = useDateRangePresets(presetsProp);
	const [condition, setCondition] = useFieldCondition(field);
	const range = condition?.operator === "within" ? (condition.value as DateRange) : null;
	const text = useDateRangeText(range, presets, { sinceLabel, untilLabel });

	const setRange = (next: DateRange | null) =>
		setCondition(next ? { field, operator: "within", value: next } : undefined);

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setRange(null)}
			chipValue={
				<ChipDropdown label={label} text={text} getStyles={getStyles}>
					<DateRangePicker value={range} onChange={setRange} presets={presets} />
				</ChipDropdown>
			}
			getStyles={getStyles}
		>
			<DateRangeInput
				aria-label={label}
				placeholder={placeholder}
				value={range}
				onChange={setRange}
				presets={presets}
				sinceLabel={sinceLabel}
				untilLabel={untilLabel}
				clearable
				clearLabel={clearLabel}
				popoverProps={{ withinPortal: false }}
				{...getStyles("value")}
			/>
		</FilterShell>
	);
});

DateFilter.displayName = "mantine-blocks/DateFilter";
