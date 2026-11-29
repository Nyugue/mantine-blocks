import { type Factory, factory, NativeSelect, NumberInput, type NumberInputProps, useProps } from "@mantine/core";
import { useUncontrolled } from "@mantine/hooks";
import { useState } from "react";
import { useFormatSettings } from "../../theme/BlocksProvider";
import classes from "./DurationInput.module.css";

export type DurationUnit = "minute" | "hour" | "day" | "week";

export interface DurationInputProps
	extends Omit<NumberInputProps, "value" | "defaultValue" | "onChange" | "decimalScale"> {
	/** In minutes, as in `formatDuration` */
	value?: number | null;
	defaultValue?: number | null;
	onChange?: (value: number | null) => void;
	/** Units in the menu. The field starts in the largest one that divides the value, and picking another keeps the number. @default ["minute", "hour", "day"] */
	units?: DurationUnit[];
	/** Names the units in this language. Replaces the provider's locale. */
	locale?: string;
	/** Accessible name of the unit menu @default "Unit" */
	unitLabel?: string;
}

export type DurationInputFactory = Factory<{
	props: DurationInputProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	units: ["minute", "hour", "day"],
	unitLabel: "Unit",
	hideControls: true,
	min: 0,
} satisfies Partial<DurationInputProps>;

const minutesIn: Record<DurationUnit, number> = { minute: 1, hour: 60, day: 1440, week: 10_080 };

const largestUnit = (minutes: number | null, units: DurationUnit[]) =>
	units.findLast((unit) => minutes && minutes % minutesIn[unit] === 0) ?? units[0] ?? "minute";

export const DurationInput = factory<DurationInputFactory>((_props) => {
	const { value, defaultValue, onChange, units, locale, unitLabel, className, ...others } = useProps(
		"DurationInput",
		defaultProps,
		_props,
	);

	const [settings] = useFormatSettings();
	const resolved = locale ?? settings.locale;

	const [minutes, setMinutes] = useUncontrolled({ value, defaultValue, finalValue: null, onChange });

	const [chosenUnit, setChosenUnit] = useState<DurationUnit>();
	const unit = chosenUnit ?? largestUnit(minutes, units);
	const amount = minutes === null ? null : Number((minutes / minutesIn[unit]).toFixed(2));

	const unitName = (option: DurationUnit) =>
		new Intl.NumberFormat(resolved, { style: "unit", unit: option, unitDisplay: "long" })
			.formatToParts(amount ?? 2)
			.find((part) => part.type === "unit")?.value ?? option;

	return (
		<NumberInput
			className={[classes.root, className].join(" ")}
			value={amount ?? ""}
			onChange={(next) => {
				setChosenUnit(unit);

				if (next === "") setMinutes(null);
				else if (Number.isFinite(Number(next))) setMinutes(Math.round(Number(next) * minutesIn[unit]));
			}}
			decimalScale={2}
			rightSection={
				<NativeSelect
					variant="unstyled"
					aria-label={unitLabel}
					data={units.map((option) => ({ value: option, label: unitName(option) }))}
					value={unit}
					onChange={(event) => {
						const next = event.currentTarget.value as DurationUnit;

						setChosenUnit(next);

						if (amount !== null) setMinutes(Math.round(amount * minutesIn[next]));
					}}
					w="100%"
					rightSectionWidth="calc(var(--input-height) * 2 / 3)"
				/>
			}
			rightSectionWidth="calc(var(--input-height) * 3)"
			rightSectionPointerEvents="all"
			{...others}
		/>
	);
});

DurationInput.displayName = "mantine-blocks/DurationInput";
