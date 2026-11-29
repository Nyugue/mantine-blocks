import {
	type BoxProps,
	type ElementProps,
	type Factory,
	Flex,
	factory,
	Group,
	NavLink,
	Stack,
	useMatches,
	useProps,
} from "@mantine/core";
import { DateInput, DatePicker, type DateStringValue, DatesProvider, useDatesContext } from "@mantine/dates";
import { useUncontrolled } from "@mantine/hooks";
import { useState } from "react";
import { type DateRange, isSameDateRange, resolveDateRange } from "../../core/dateRange";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface DateRangePreset {
	label: string;
	value: DateRange;
}

export interface DateRangePickerProps extends BoxProps, ElementProps<"div", "onChange" | "defaultValue"> {
	/** Fixed dates, or a period such as the last 30 days that stays relative to today. `null` is any date. */
	value?: DateRange | null;
	defaultValue?: DateRange | null;
	onChange?: (value: DateRange | null) => void;
	/** @default Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year */
	presets?: DateRangePreset[];
	/** @default "From" */
	fromLabel?: string;
	/** @default "To" */
	toLabel?: string;
}

export type DateRangePickerFactory = Factory<{
	props: DateRangePickerProps;
	ref: HTMLDivElement;
}>;

export const defaultPresets: DateRangePreset[] = [
	{ label: "Today", value: { current: "day" } },
	{ label: "Yesterday", value: { previous: "day" } },
	{ label: "Last 7 days", value: { last: 7, unit: "day" } },
	{ label: "Last 30 days", value: { last: 30, unit: "day" } },
	{ label: "This month", value: { current: "month" } },
	{ label: "Last month", value: { previous: "month" } },
	{ label: "This year", value: { current: "year" } },
];

const defaultProps = {
	presets: defaultPresets,
	fromLabel: "From",
	toLabel: "To",
} satisfies Partial<DateRangePickerProps>;

export function useResolvedDateRange(range: DateRange | null | undefined) {
	const [{ timeZone }] = useFormatSettings();
	const { getFirstDayOfWeek } = useDatesContext();
	const [now] = useState(() => Date.now());

	return range ? resolveDateRange(range, { now, timeZone, firstDayOfWeek: getFirstDayOfWeek() }) : {};
}

export const DateRangePicker = factory<DateRangePickerFactory>((_props) => {
	const { value, defaultValue, onChange, presets, fromLabel, toLabel, ...others } = useProps(
		"DateRangePicker",
		defaultProps,
		_props,
	);

	const [range, setRange] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });
	const { from = null, to = null } = useResolvedDateRange(range);

	const [shownMonth, setShownMonth] = useState(0);
	const months = useMatches({ base: 1, sm: 2 });
	const { locale, firstDayOfWeek, weekendDays, labelSeparator } = useDatesContext();

	const setDates = (nextFrom: DateStringValue | null, nextTo: DateStringValue | null) =>
		setRange(nextFrom || nextTo ? { ...(nextFrom && { from: nextFrom }), ...(nextTo && { to: nextTo }) } : null);

	return (
		<Flex direction={{ base: "column", sm: "row" }} align={{ base: "stretch", sm: "flex-start" }} gap="md" {...others}>
			<Stack gap={0} miw="max-content">
				{presets.map((preset) => (
					<NavLink
						key={preset.label}
						component="button"
						label={preset.label}
						active={range !== null && isSameDateRange(range, preset.value)}
						aria-pressed={range !== null && isSameDateRange(range, preset.value)}
						onClick={() => {
							setRange(preset.value);
							setShownMonth((count) => count + 1);
						}}
					/>
				))}
			</Stack>

			<Stack gap="sm" w={months > 1 ? "min-content" : undefined}>
				<Group gap="sm" grow>
					<DateInput
						label={fromLabel}
						value={from}
						onChange={(date) => setDates(date, to)}
						clearable
						valueFormat="MMM D, YYYY"
						miw={0}
						maxDate={to ?? undefined}
					/>
					<DateInput
						label={toLabel}
						value={to}
						onChange={(date) => setDates(from, date)}
						clearable
						valueFormat="MMM D, YYYY"
						miw={0}
						minDate={from ?? undefined}
					/>
				</Group>

				<DatesProvider settings={{ locale, firstDayOfWeek, weekendDays, labelSeparator, consistentWeeks: true }}>
					<DatePicker
						key={shownMonth}
						type="range"
						allowSingleDateInRange
						numberOfColumns={months}
						columnsToScroll={1}
						fullWidth={months === 1}
						defaultDate={from ?? to ?? undefined}
						value={[from, to]}
						onChange={([start, end]) => setDates(start, end)}
					/>
				</DatesProvider>
			</Stack>
		</Flex>
	);
});

DateRangePicker.displayName = "mantine-blocks/DateRangePicker";
