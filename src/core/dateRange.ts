import dayjs, { type Dayjs } from "dayjs";
import quarterOfYear from "dayjs/plugin/quarterOfYear.js";
import timezone from "dayjs/plugin/timezone.js";
import utc from "dayjs/plugin/utc.js";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(quarterOfYear);

export type DateRangeUnit = "day" | "week" | "month" | "quarter" | "year";

/** Fixed dates, or a period that stays relative to today. Plain JSON, for URLs and saved views. */
export type DateRange =
	| { from?: string; to?: string }
	| { last: number; unit: "day" | "week" | "month" }
	| { current: DateRangeUnit }
	| { previous: DateRangeUnit };

export interface ResolveDateRangeOptions {
	now: Date | number;
	/** Where "today" is @default the runtime's time zone */
	timeZone?: string;
	/** 0 for Sunday, 1 for Monday @default 1 */
	firstDayOfWeek?: number;
}

const toDay = (date: Dayjs) => date.format("YYYY-MM-DD");

const startOf = (date: Dayjs, unit: DateRangeUnit, firstDayOfWeek: number) =>
	unit === "week" ? date.subtract((date.day() - firstDayOfWeek + 7) % 7, "day") : date.startOf(unit);

function period(date: Dayjs, unit: DateRangeUnit, firstDayOfWeek: number) {
	const start = startOf(date, unit, firstDayOfWeek);

	const next = unit === "quarter" ? start.add(1, "quarter") : start.add(1, unit);

	return { from: toDay(start), to: toDay(next.subtract(1, "day")) };
}

/** The range's first and last days, both included, as YYYY-MM-DD. A missing end is open. */
export function resolveDateRange(
	range: DateRange,
	{ now, timeZone, firstDayOfWeek = 1 }: ResolveDateRangeOptions,
): { from?: string; to?: string } {
	const today = dayjs(toDay(timeZone ? dayjs(now).tz(timeZone) : dayjs(now)));

	if ("current" in range) return period(today, range.current, firstDayOfWeek);

	if ("previous" in range) {
		return period(startOf(today, range.previous, firstDayOfWeek).subtract(1, "day"), range.previous, firstDayOfWeek);
	}

	if ("last" in range) return { from: toDay(today.subtract(range.last, range.unit).add(1, "day")), to: toDay(today) };

	return range;
}

export function isSameDateRange(first: DateRange, second: DateRange) {
	const a: Record<string, unknown> = first;
	const b: Record<string, unknown> = second;

	return Object.keys({ ...a, ...b }).every((key) => a[key] === b[key]);
}
