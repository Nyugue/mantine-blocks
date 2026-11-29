import {
	type BoxProps,
	type ElementProps,
	type Factory,
	Flex,
	factory,
	Group,
	Input,
	NavLink,
	Stack,
	useMatches,
	useProps,
} from "@mantine/core";
import { DateInput, DatePicker, type DateStringValue, DatesProvider, useDatesContext } from "@mantine/dates";
import { useUncontrolled } from "@mantine/hooks";
import { type ReactNode, useState } from "react";
import { type DateRange, isSameDateRange } from "../../core/dateRange";
import { type DateRangePreset, dateInputFormats, defaultPresets, useResolvedDateRange } from "../../shared/dateRange";
import { useFormatSettings } from "../../theme/BlocksProvider";

export type { DateRangePreset };

export interface DateRangePickerProps extends BoxProps, ElementProps<"div", "onChange" | "defaultValue"> {
	/** Fixed dates, or a period such as the last 30 days that stays relative to today. `null` is any date. */
	value?: DateRange | null;
	defaultValue?: DateRange | null;
	onChange?: (value: DateRange | null) => void;
	label?: ReactNode;
	description?: ReactNode;
	error?: ReactNode;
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

const defaultProps = {
	presets: defaultPresets,
	fromLabel: "From",
	toLabel: "To",
} satisfies Partial<DateRangePickerProps>;

export const DateRangePicker = factory<DateRangePickerFactory>((_props) => {
	"use memo";

	const { value, defaultValue, onChange, label, description, error, presets, fromLabel, toLabel, ...others } = useProps(
		"DateRangePicker",
		defaultProps,
		_props,
	);

	const [range, setRange] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });
	const { from = null, to = null } = useResolvedDateRange(range);

	const [calendarKey, setCalendarKey] = useState(0);
	const months = useMatches({ base: 1, sm: 2 });
	const { locale, firstDayOfWeek, weekendDays, labelSeparator } = useDatesContext();

	const setDates = (nextFrom: DateStringValue | null, nextTo: DateStringValue | null) =>
		setRange(nextFrom || nextTo ? { ...(nextFrom && { from: nextFrom }), ...(nextTo && { to: nextTo }) } : null);

	const [{ dateFormat = "medium" }] = useFormatSettings();
	const dateInput = { clearable: true, valueFormat: dateInputFormats[dateFormat], miw: 0 };

	return (
		<Input.Wrapper label={label} description={description} error={error} labelElement="div" {...others}>
			<Flex direction={{ base: "column", sm: "row" }} align={{ base: "stretch", sm: "flex-start" }} gap="md">
				<Stack gap={0} miw="max-content">
					{presets.map((preset) => {
						const active = range !== null && isSameDateRange(range, preset.value);

						return (
							<NavLink
								key={preset.label}
								component="button"
								label={preset.label}
								active={active}
								aria-pressed={active}
								onClick={() => {
									setRange(preset.value);
									setCalendarKey((key) => key + 1);
								}}
							/>
						);
					})}
				</Stack>

				<Stack gap="sm" w={months > 1 ? "min-content" : undefined}>
					<Group gap="sm" grow>
						<DateInput
							{...dateInput}
							label={fromLabel}
							value={from}
							onChange={(date) => setDates(date, to)}
							maxDate={to ?? undefined}
						/>
						<DateInput
							{...dateInput}
							label={toLabel}
							value={to}
							onChange={(date) => setDates(from, date)}
							minDate={from ?? undefined}
						/>
					</Group>

					<DatesProvider settings={{ locale, firstDayOfWeek, weekendDays, labelSeparator, consistentWeeks: true }}>
						<DatePicker
							key={calendarKey}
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
		</Input.Wrapper>
	);
});

DateRangePicker.displayName = "mantine-blocks/DateRangePicker";
