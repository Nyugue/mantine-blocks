import { type Factory, factory, useProps } from "@mantine/core";
import type { DateRange } from "../../core/dateRange";
import { type DateRangePreset, useDateRangePresets, useDateRangeText } from "../../shared/dateRange";
import { useFieldCondition } from "../../shared/filterScope";
import { ChipDropdown, type FilterProps, FilterShell, filterDefaults } from "../../shared/filterShell";
import { DateRangeInput } from "../DateRangeInput/DateRangeInput";
import { DateRangePicker } from "../DateRangePicker/DateRangePicker";

export interface DateFilterProps extends Omit<FilterProps, "operatorLabel"> {
	/** @default Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year */
	presets?: DateRangePreset[];
	/** In the empty field @default "Any date" */
	placeholder?: string;
}

export type DateFilterFactory = Factory<{
	props: DateFilterProps;
}>;

const defaultProps = {
	...filterDefaults,
	placeholder: "Any date",
} satisfies Partial<DateFilterProps>;

export const DateFilter = factory<DateFilterFactory>((_props) => {
	"use memo";

	const {
		field,
		label,
		variant,
		clearLabel,
		presets: presetsProp,
		placeholder,
	} = useProps("DateFilter", defaultProps, _props);
	const presets = useDateRangePresets(presetsProp);

	const [condition, setCondition] = useFieldCondition(field);
	const range = condition?.operator === "within" ? (condition.value as DateRange) : null;
	const text = useDateRangeText(range, presets);

	const setRange = (next: DateRange | null) =>
		setCondition(next ? { field, operator: "within", value: next } : undefined);

	return (
		<FilterShell
			label={label}
			variant={variant}
			clearLabel={clearLabel}
			onClear={() => setRange(null)}
			chipValue={
				<ChipDropdown label={label} text={text}>
					<DateRangePicker value={range} onChange={setRange} presets={presets} />
				</ChipDropdown>
			}
		>
			<DateRangeInput
				aria-label={label}
				placeholder={placeholder}
				value={range}
				onChange={setRange}
				presets={presets}
				clearable
				clearLabel={clearLabel}
				popoverProps={{ withinPortal: false }}
			/>
		</FilterShell>
	);
});

DateFilter.displayName = "mantine-blocks/DateFilter";
