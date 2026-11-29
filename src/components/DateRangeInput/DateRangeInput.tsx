import {
	CloseButton,
	type ElementProps,
	type Factory,
	factory,
	Input,
	InputBase,
	type InputBaseProps,
	Popover,
	type PopoverProps,
	useProps,
} from "@mantine/core";
import type { DateStringValue } from "@mantine/dates";
import { useUncontrolled } from "@mantine/hooks";
import dayjs from "dayjs";
import { useState } from "react";
import { type DateRange, isSameDateRange } from "../../core/dateRange";
import { useFormatSettings } from "../../theme/BlocksProvider";
import {
	DateRangePicker,
	type DateRangePreset,
	defaultPresets,
	useResolvedDateRange,
} from "../DateRangePicker/DateRangePicker";

export interface DateRangeInputProps
	extends Omit<InputBaseProps, "value" | "defaultValue" | "onChange">,
		ElementProps<"button", "value" | "defaultValue" | "onChange"> {
	/** Fixed dates, or a period such as the last 30 days that stays relative to today. `null` is any date. */
	value?: DateRange | null;
	defaultValue?: DateRange | null;
	onChange?: (value: DateRange | null) => void;
	/** @default Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year */
	presets?: DateRangePreset[];
	placeholder?: string;
	/** Adds a button that clears the range */
	clearable?: boolean;
	/** Accessible name of the clear button @default "Clear" */
	clearLabel?: string;
	/** @default "From" */
	fromLabel?: string;
	/** @default "To" */
	toLabel?: string;
	popoverProps?: Omit<PopoverProps, "children" | "opened" | "onChange">;
}

export type DateRangeInputFactory = Factory<{
	props: DateRangeInputProps;
	ref: HTMLButtonElement;
}>;

const defaultProps = {
	presets: defaultPresets,
	clearLabel: "Clear",
	fromLabel: "From",
	toLabel: "To",
} satisfies Partial<DateRangeInputProps>;

function formatDates(from: DateStringValue | undefined, to: DateStringValue | undefined, locale: string | undefined) {
	const format = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
	const date = (day: DateStringValue) => dayjs(day).toDate();

	if (from && to) return format.formatRange(date(from), date(to));
	if (from) return `${format.format(date(from))} –`;
	if (to) return `– ${format.format(date(to))}`;

	return "";
}

export const DateRangeInput = factory<DateRangeInputFactory>((_props) => {
	const {
		value,
		defaultValue,
		onChange,
		presets,
		placeholder,
		clearable,
		clearLabel,
		fromLabel,
		toLabel,
		popoverProps,
		...others
	} = useProps("DateRangeInput", defaultProps, _props);

	const [range, setRange] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });
	const [opened, setOpened] = useState(false);

	const [{ locale }] = useFormatSettings();
	const { from, to } = useResolvedDateRange(range);

	const text =
		(range && presets.find((preset) => isSameDateRange(preset.value, range))?.label) || formatDates(from, to, locale);

	return (
		<Popover opened={opened} onChange={setOpened} position="bottom-start" shadow="md" trapFocus {...popoverProps}>
			<Popover.Target>
				<InputBase
					component="button"
					type="button"
					pointer
					onClick={() => setOpened((current) => !current)}
					rightSection={
						clearable && range && <CloseButton size="sm" aria-label={clearLabel} onClick={() => setRange(null)} />
					}
					rightSectionPointerEvents={clearable && range ? "all" : "none"}
					{...others}
				>
					{text || <Input.Placeholder>{placeholder}</Input.Placeholder>}
				</InputBase>
			</Popover.Target>

			<Popover.Dropdown maw="calc(100vw - 2 * var(--mantine-spacing-md))">
				<DateRangePicker value={range} onChange={setRange} presets={presets} fromLabel={fromLabel} toLabel={toLabel} />
			</Popover.Dropdown>
		</Popover>
	);
});

DateRangeInput.displayName = "mantine-blocks/DateRangeInput";
