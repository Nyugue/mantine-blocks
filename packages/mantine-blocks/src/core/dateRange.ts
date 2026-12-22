import dayjs, { type Dayjs } from "dayjs";
import quarterOfYear from "dayjs/plugin/quarterOfYear.js";
import timezone from "dayjs/plugin/timezone.js";
import utc from "dayjs/plugin/utc.js";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(quarterOfYear);

export type DateRangeUnit = "day" | "week" | "month" | "quarter" | "year";

/** A period of whole days that stays relative to now */
export type DayPeriod =
	| { last: number; unit: "day" | "week" | "month" }
	| { current: DateRangeUnit }
	| { previous: DateRangeUnit };

/** Fixed dates, or a period that stays relative to now, or every day before one, such as `{ before: { current: "day" } }` for before today. Plain JSON, for URLs and saved views. */
export type DateRange =
	| { from?: string; to?: string }
	| { last: number; unit: "minute" | "hour" | "day" | "week" | "month" }
	| { current: DateRangeUnit }
	| { previous: DateRangeUnit }
	| { before: DayPeriod };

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

const todayOf = (now: Date | number, timeZone: string | undefined) =>
	dayjs(toDay(timeZone ? dayjs(now).tz(timeZone) : dayjs(now)));

const inMinutes = (range: DateRange): range is { last: number; unit: "minute" | "hour" } =>
	"last" in range && (range.unit === "minute" || range.unit === "hour");

// whole minutes, so a list's query stays the same between renders
const minuteOf = (now: Date | number) => dayjs(now).startOf("minute");

/** The range's first and last days, both included, as YYYY-MM-DD, or for minutes and hours its first instant as an ISO date-time. A missing end is open. */
export function resolveDateRange(
	range: DateRange,
	{ now, timeZone, firstDayOfWeek = 1 }: ResolveDateRangeOptions,
): { from?: string; to?: string } {
	if (inMinutes(range)) {
		return { from: minuteOf(now).subtract(range.last, range.unit).toISOString() };
	}

	if ("before" in range) {
		const { from } = resolveDateRange(range.before, { now, timeZone, firstDayOfWeek });

		return { to: toDay(dayjs(from).subtract(1, "day")) };
	}

	const today = todayOf(now, timeZone);

	if ("current" in range) {
		return period(today, range.current, firstDayOfWeek);
	}

	if ("previous" in range) {
		return period(startOf(today, range.previous, firstDayOfWeek).subtract(1, "day"), range.previous, firstDayOfWeek);
	}

	if ("last" in range) {
		return { from: toDay(today.subtract(range.last, range.unit).add(1, "day")), to: toDay(today) };
	}

	return range;
}

const back = (date: Dayjs, amount: number, unit: DateRangeUnit) =>
	unit === "quarter" ? date.subtract(amount, "quarter") : date.subtract(amount, unit);

export function previousDateRange(
	range: DateRange,
	{ now, timeZone, firstDayOfWeek = 1 }: ResolveDateRangeOptions,
): { from: string; to: string } | undefined {
	if ("before" in range) {
		return undefined;
	}

	if (inMinutes(range)) {
		const from = minuteOf(now).subtract(range.last, range.unit);

		return { from: from.subtract(range.last, range.unit).toISOString(), to: from.toISOString() };
	}

	const today = todayOf(now, timeZone);

	if ("current" in range) {
		const start = startOf(today, range.current, firstDayOfWeek);

		return { from: toDay(back(start, 1, range.current)), to: toDay(back(today, 1, range.current)) };
	}

	if ("previous" in range) {
		const start = back(startOf(today, range.previous, firstDayOfWeek), 1, range.previous);

		return period(start.subtract(1, "day"), range.previous, firstDayOfWeek);
	}

	if ("last" in range) {
		const from = today.subtract(range.last, range.unit).add(1, "day");

		return { from: toDay(from.subtract(range.last, range.unit)), to: toDay(from.subtract(1, "day")) };
	}

	if (!range.from || !range.to) {
		return undefined;
	}

	const from = dayjs(range.from);
	const days = dayjs(range.to).diff(from, "day") + 1;

	return { from: toDay(from.subtract(days, "day")), to: toDay(from.subtract(1, "day")) };
}

export function isSameDateRange(first: DateRange, second: DateRange): boolean {
	if ("before" in first || "before" in second) {
		return "before" in first && "before" in second && isSameDateRange(first.before, second.before);
	}

	const a: Record<string, unknown> = first;
	const b: Record<string, unknown> = second;

	return Object.keys({ ...a, ...b }).every((key) => a[key] === b[key]);
}
