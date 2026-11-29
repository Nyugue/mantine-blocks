import { useDatesContext } from "@mantine/dates";
import { useState } from "react";
import { type DateRange, resolveDateRange } from "../core/dateRange";
import { useFormatSettings } from "../theme/BlocksProvider";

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

export function useResolvedDateRange(range: DateRange | null | undefined) {
	const [{ timeZone }] = useFormatSettings();
	const { getFirstDayOfWeek } = useDatesContext();
	const [now] = useState(() => Date.now());

	return range ? resolveDateRange(range, { now, timeZone, firstDayOfWeek: getFirstDayOfWeek() }) : {};
}
