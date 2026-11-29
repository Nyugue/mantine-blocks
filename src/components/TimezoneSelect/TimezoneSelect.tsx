import { type Factory, factory, Select, useProps } from "@mantine/core";
import { useMemo, useState } from "react";
import { type IntlSelectProps, intlData, optionRenderer } from "../../shared/intlSelect";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface TimezoneSelectProps extends IntlSelectProps {
	/** Heading of the other time zones when some are pinned @default "All time zones" */
	allLabel?: string;
}

export type TimezoneSelectFactory = Factory<{
	props: TimezoneSelectProps;
	ref: HTMLInputElement;
}>;

const defaultProps = {
	searchable: true,
	pinnedLabel: "Pinned",
	allLabel: "All time zones",
} satisfies Partial<TimezoneSelectProps>;

function currentOffsets(zones: readonly string[], locale: string | undefined) {
	const now = new Date();

	return new Map(
		zones.map((timeZone) => [
			timeZone,
			new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "shortOffset" })
				.formatToParts(now)
				.find((part) => part.type === "timeZoneName")?.value,
		]),
	);
}

export const TimezoneSelect = factory<TimezoneSelectFactory>((_props) => {
	const { pinned, pinnedLabel, allLabel, locale, onDropdownOpen, ...others } = useProps(
		"TimezoneSelect",
		defaultProps,
		_props,
	);

	const [settings] = useFormatSettings();
	const resolved = locale ?? settings.locale;

	// Offsets change with daylight saving, so they're read when the list opens
	const [offsets, setOffsets] = useState<Map<string, string | undefined>>();

	const data = useMemo(
		() =>
			intlData(Intl.supportedValuesOf("timeZone"), (zone) => zone.replaceAll("_", " "), {
				pinned,
				pinnedLabel,
				allLabel,
				locale: resolved,
			}),
		[pinned, pinnedLabel, allLabel, resolved],
	);

	return (
		<Select
			data={data}
			renderOption={optionRenderer((zone) => offsets?.get(zone))}
			onDropdownOpen={() => {
				setOffsets(currentOffsets(Intl.supportedValuesOf("timeZone"), resolved));
				onDropdownOpen?.();
			}}
			{...others}
		/>
	);
});

TimezoneSelect.displayName = "mantine-blocks/TimezoneSelect";
