import { useProps } from "@mantine/core";
import { type DateStringValue, useDatesContext } from "@mantine/dates";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat.js";
import localizedFormat from "dayjs/plugin/localizedFormat.js";
import { type DateRange, isSameDateRange, resolveDateRange } from "../core/dateRange";
import type { DateFormat } from "../core/format";
import { useNow } from "../hooks/useNow";
import { useFormatSettings } from "../theme/BlocksProvider";

dayjs.extend(localizedFormat);
dayjs.extend(customParseFormat);

export const dateInputFormats: Record<DateFormat, string> = {
	long: "LL",
	medium: "ll",
	numeric: "L",
	iso: "YYYY-MM-DD",
};

export interface DateRangePreset {
	label: string;
	value: DateRange;
}

export const defaultPresets: DateRangePreset[] = [
	{ label: "Today", value: { current: "day" } },
	{ label: "Yesterday", value: { previous: "day" } },
	{ label: "Last 7 days", value: { last: 7, unit: "day" } },
	{ label: "Last 30 days", value: { last: 30, unit: "day" } },
	{ label: "This month", value: { current: "month" } },
	{ label: "Last month", value: { previous: "month" } },
	{ label: "This year", value: { current: "year" } },
];

export interface OpenRangeLabels {
	/** A range with only a start, a function of its formatted date @default (date) => `since ${date}` */
	sinceLabel?: (date: string) => string;
	/** A range with only an end, a function of its formatted date @default (date) => `until ${date}` */
	untilLabel?: (date: string) => string;
}

export const openRangeLabels = {
	sinceLabel: (date: string) => `since ${date}`,
	untilLabel: (date: string) => `until ${date}`,
} satisfies OpenRangeLabels;

export function useDateRangePresets(presets: DateRangePreset[] | undefined) {
	return useProps("DateRangePicker", { presets: defaultPresets }, { presets }).presets;
}

/** The range's dates. One relative to now is `null` until the clock is read after mount, so the server and the browser render the same days. */
export function useResolvedDateRange(range: DateRange | null | undefined) {
	const now = useNow();
	const [{ timeZone }] = useFormatSettings();
	const { getFirstDayOfWeek } = useDatesContext();

	if (!range) {
		return {};
	}

	if (now === null) {
		return "from" in range || "to" in range ? range : null;
	}

	return resolveDateRange(range, { now, timeZone, firstDayOfWeek: getFirstDayOfWeek() });
}

function formatDates(
	from: DateStringValue | undefined,
	to: DateStringValue | undefined,
	locale: string | undefined,
	{ sinceLabel, untilLabel }: Required<OpenRangeLabels>,
) {
	const withTime = from?.includes("T") || to?.includes("T");
	const format = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: withTime ? "short" : undefined });
	const date = (day: DateStringValue) => dayjs(day).toDate();

	if (from && to) {
		return format.formatRange(date(from), date(to));
	}

	if (from) {
		return sinceLabel(format.format(date(from)));
	}

	if (to) {
		return untilLabel(format.format(date(to)));
	}

	return "";
}

export function useDateRangeText(
	range: DateRange | null | undefined,
	presets: DateRangePreset[],
	labels: Required<OpenRangeLabels>,
) {
	const [{ locale }] = useFormatSettings();
	const { from, to } = useResolvedDateRange(range) ?? {};

	return (
		(range && presets.find((preset) => isSameDateRange(preset.value, range))?.label) ||
		formatDates(from, to, locale, labels)
	);
}
