import {
	type ElementProps,
	type Factory,
	factory,
	Input,
	InputBase,
	type InputBaseProps,
	Popover,
	type PopoverProps,
	Text,
	useProps,
} from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { useState } from "react";
import { type OpenRangeLabels, openRangeLabels, useDateRangePresets, useDateRangeText } from "../../shared/dateRange";
import { DateRangePicker, type DateRangePickerProps } from "../DateRangePicker/DateRangePicker";

export interface DateRangeInputProps
	extends Omit<InputBaseProps, "value" | "defaultValue" | "onChange">,
		Pick<DateRangePickerProps, "value" | "defaultValue" | "onChange" | "presets" | "fromLabel" | "toLabel">,
		OpenRangeLabels,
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
	...openRangeLabels,
} satisfies Partial<DateRangeInputProps>;

export const DateRangeInput = factory<DateRangeInputFactory>((_props) => {
	"use memo";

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
		sinceLabel,
		untilLabel,
		popoverProps,
		"aria-label": ariaLabel,
		...others
	} = useProps("DateRangeInput", defaultProps, _props);

	const [range, setRange] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });
	const [opened, setOpened] = useState(false);

	const pickerPresets = useDateRangePresets(presets);
	const text = useDateRangeText(range, pickerPresets, { sinceLabel, untilLabel });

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
					aria-label={ariaLabel && (text || placeholder) ? `${ariaLabel}: ${text || placeholder}` : ariaLabel}
				>
					<Text span inherit truncate display="block">
						{text || <Input.Placeholder>{placeholder}</Input.Placeholder>}
					</Text>
				</InputBase>
			</Popover.Target>

			<Popover.Dropdown>
				<DateRangePicker value={range} onChange={setRange} presets={presets} fromLabel={fromLabel} toLabel={toLabel} />
			</Popover.Dropdown>
		</Popover>
	);
});

DateRangeInput.displayName = "mantine-blocks/DateRangeInput";
