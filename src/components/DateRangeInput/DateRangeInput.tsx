import {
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
import { isSameDateRange } from "../../core/dateRange";
import { defaultPresets, useResolvedDateRange } from "../../shared/dateRange";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { DateRangePicker, type DateRangePickerProps } from "../DateRangePicker/DateRangePicker";

export interface DateRangeInputProps
	extends Omit<InputBaseProps, "value" | "defaultValue" | "onChange">,
		Pick<DateRangePickerProps, "value" | "defaultValue" | "onChange" | "presets" | "fromLabel" | "toLabel">,
		ElementProps<"button", "value" | "defaultValue" | "onChange"> {
	placeholder?: string;
	/** Adds a button that clears the range */
	clearable?: boolean;
	/** Accessible name of the clear button @default "Clear" */
	clearLabel?: string;
	popoverProps?: Omit<PopoverProps, "children" | "opened" | "onChange">;
}

export type DateRangeInputFactory = Factory<{
	props: DateRangeInputProps;
	ref: HTMLButtonElement;
}>;

const defaultProps = {
	clearLabel: "Clear",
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
	const pickerPresets = useProps("DateRangePicker", { presets: defaultPresets }, { presets }).presets;

	const text =
		(range && pickerPresets.find((preset) => isSameDateRange(preset.value, range))?.label) ||
		formatDates(from, to, locale);

	return (
		<Popover opened={opened} onChange={setOpened} position="bottom-start" shadow="md" trapFocus {...popoverProps}>
			<Popover.Target>
				<InputBase
					component="button"
					type="button"
					pointer
					onClick={() => setOpened((current) => !current)}
					rightSection={
						clearable && range && <Input.ClearButton aria-label={clearLabel} onClick={() => setRange(null)} />
					}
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
