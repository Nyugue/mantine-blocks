export const emptyValue = "—";

export const tabularStyle = { fontVariantNumeric: "tabular-nums" } as const;

export type DateLike = Date | string | number;

type Empty = null | undefined;

function toDate(value: DateLike | Empty) {
	const date = value == null || value === "" ? undefined : value instanceof Date ? value : new Date(value);

	return date && !Number.isNaN(date.getTime()) ? date : undefined;
}

const isNumber = (value: number | Empty): value is number => value != null && Number.isFinite(value);

export function currencyFractionDigits(currency: string, locale?: string) {
	return new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
}

export interface MoneyFormatOptions {
	compact?: boolean;
	wholeUnits?: boolean;
	/** Fixed number of fraction digits */
	decimals?: number;
}

const fractionDigits = (decimals: number | undefined) =>
	decimals === undefined ? {} : { minimumFractionDigits: decimals, maximumFractionDigits: decimals };

/** `amount` is in the currency's minor unit, cents for USD */
export function formatMoney(
	amount: number | Empty,
	currency: string,
	locale?: string,
	{ compact = false, wholeUnits = false, decimals }: MoneyFormatOptions = {},
) {
	if (!isNumber(amount)) return emptyValue;

	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency,
		...(compact && { notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }),
		...fractionDigits(wholeUnits ? 0 : decimals),
	}).format(amount / 10 ** currencyFractionDigits(currency, locale));
}

export function formatNumber(
	value: number | Empty,
	{ compact = false, locale, decimals }: { compact?: boolean; locale?: string; decimals?: number } = {},
) {
	if (!isNumber(value)) return emptyValue;

	return new Intl.NumberFormat(locale, {
		...(compact && { notation: "compact", maximumFractionDigits: 1 }),
		...fractionDigits(decimals),
	}).format(value);
}

export type DateFormat = "long" | "medium" | "numeric" | "iso";

export interface DateFormatOptions {
	/** "November 28, 2026", "Nov 28, 2026", "11/28/2026" or "2026-11-28" @default "medium" */
	dateFormat?: DateFormat;
	/** 12 or 24 hours, the locale's choice without it */
	hourCycle?: "h12" | "h23";
}

const datePartOptions: Record<Exclude<DateFormat, "iso">, Intl.DateTimeFormatOptions> = {
	long: { year: "numeric", month: "long", day: "numeric" },
	medium: { year: "numeric", month: "short", day: "numeric" },
	numeric: { year: "numeric", month: "2-digit", day: "2-digit" },
};

/** The full date and time with its time zone, for a tooltip */
export function formatExactDate(value: DateLike | Empty, locale?: string, timeZone?: string) {
	const date = toDate(value);

	return date
		? new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "long", timeZone }).format(date)
		: undefined;
}

export function formatDate(
	value: DateLike | Empty,
	format: "date" | "datetime" | "time",
	locale?: string,
	timeZone?: string,
	{ dateFormat = "medium", hourCycle }: DateFormatOptions = {},
) {
	const date = toDate(value);

	if (!date) return emptyValue;

	const twelveHours = new Intl.DateTimeFormat(locale, { hour: "numeric", hourCycle }).resolvedOptions().hour12;

	const time: Intl.DateTimeFormatOptions = {
		hour: twelveHours ? "numeric" : "2-digit",
		minute: "2-digit",
		hourCycle,
	};

	if (dateFormat === "iso" && format !== "time") {
		const day = dayKey(date, timeZone);

		return format === "date" ? day : `${day} ${new Intl.DateTimeFormat(locale, { ...time, timeZone }).format(date)}`;
	}

	return new Intl.DateTimeFormat(locale, {
		...(format !== "time" && dateFormat !== "iso" && datePartOptions[dateFormat]),
		...(format !== "date" && time),
		timeZone,
	}).format(date);
}

export interface CountForms {
	one: string;
	other: string;
	zero?: string;
	two?: string;
	few?: string;
	many?: string;
}

export function formatCount(count: number | Empty, forms: CountForms, locale?: string) {
	if (!isNumber(count)) return emptyValue;

	return `${formatNumber(count, { locale })} ${forms[new Intl.PluralRules(locale).select(count)] ?? forms.other}`;
}

export function formatPercent(
	value: number | Empty,
	{ decimals, locale, signed = false }: { decimals?: number; locale?: string; signed?: boolean } = {},
) {
	if (!isNumber(value)) return emptyValue;

	return new Intl.NumberFormat(locale, {
		style: "percent",
		signDisplay: signed ? "exceptZero" : "auto",
		minimumFractionDigits: decimals ?? 0,
		maximumFractionDigits: decimals ?? 1,
	}).format(value);
}

export function percentChange(current: number | Empty, previous: number | Empty) {
	if (!isNumber(current) || !isNumber(previous) || previous === 0) return null;

	return (current - previous) / Math.abs(previous);
}

const fileSizeUnits = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

export function formatFileSize(bytes: number | Empty, locale?: string) {
	if (!isNumber(bytes)) return emptyValue;

	const exponent = Math.min(fileSizeUnits.length - 1, bytes > 0 ? Math.floor(Math.log10(bytes) / 3) : 0);
	const value = bytes / 1000 ** exponent;

	return new Intl.NumberFormat(locale, {
		style: "unit",
		unit: fileSizeUnits[exponent],
		unitDisplay: exponent === 0 ? "long" : "short",
		maximumFractionDigits: value < 10 && exponent > 0 ? 1 : 0,
	}).format(value);
}

/** `dayIndex` 0 is Sunday */
export function formatWeekday(
	dayIndex: number | Empty,
	{ style = "long", locale }: { style?: "long" | "short" | "narrow"; locale?: string } = {},
) {
	if (!isNumber(dayIndex)) return emptyValue;

	return new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" }).format(Date.UTC(2023, 0, 1 + dayIndex));
}

/** Rounds to days and hours, hours and minutes, or minutes */
export function formatDuration(minutes: number | Empty, locale?: string) {
	if (!isNumber(minutes)) return emptyValue;

	const total = Math.round(Math.abs(minutes));
	const days = Math.floor(total / 1440);
	const hours = Math.floor((total % 1440) / 60);

	return new Intl.DurationFormat(locale, { style: "narrow" }).format(
		days > 0 ? { days, hours } : hours > 0 ? { hours, minutes: total % 60 } : { minutes: total },
	);
}

/** How long something ran: milliseconds under a second, then seconds, then minutes and seconds */
export function formatElapsed(milliseconds: number | Empty, locale?: string) {
	if (!isNumber(milliseconds)) return emptyValue;

	if (milliseconds < 999.5)
		return new Intl.DurationFormat(locale, { style: "narrow" }).format({ milliseconds: Math.round(milliseconds) });
	if (milliseconds < 10_000) {
		const tenths = Math.round(milliseconds / 100);
		return new Intl.DurationFormat(locale, { style: "narrow", milliseconds: "numeric", fractionalDigits: 1 }).format({
			seconds: Math.floor(tenths / 10),
			milliseconds: (tenths % 10) * 100,
		});
	}

	const narrow = new Intl.DurationFormat(locale, { style: "narrow" });
	const seconds = Math.round(milliseconds / 1000);
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);

	return narrow.format(hours > 0 ? { hours, minutes } : minutes > 0 ? { minutes, seconds: seconds % 60 } : { seconds });
}

/** A time of day such as "14:30" or "14:30:15", as the locale writes it */
export function formatTime(value: string | Empty, locale?: string) {
	const [hours, minutes, seconds] = (value ?? "").split(":").map(Number);

	if (!isNumber(hours) || !isNumber(minutes)) return emptyValue;

	return new Intl.DateTimeFormat(locale, {
		hour: "numeric",
		minute: "2-digit",
		...(seconds ? { second: "2-digit" } : {}),
		timeZone: "UTC",
	}).format(Date.UTC(1970, 0, 1, hours, minutes, seconds || 0));
}

function dayKey(date: Date, timeZone?: string) {
	return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone }).format(date);
}

export function daysBetween(from: DateLike | Empty, to: DateLike | Empty, timeZone?: string) {
	const start = toDate(from);
	const end = toDate(to);

	if (!start || !end) return null;

	return Math.round((Date.parse(dayKey(end, timeZone)) - Date.parse(dayKey(start, timeZone))) / 86_400_000);
}

/** Items with an invalid date are left out */
export function groupByDay<Item>(
	items: Item[],
	getDate: (item: Item) => DateLike | Empty,
	{ timeZone }: { timeZone?: string } = {},
) {
	const groups = new Map<string, { day: string; date: Date; items: Item[] }>();

	for (const item of items) {
		const date = toDate(getDate(item));

		if (!date) continue;

		const day = dayKey(date, timeZone);
		const group = groups.get(day);

		if (group) group.items.push(item);
		else groups.set(day, { day, date, items: [item] });
	}

	return [...groups.values()];
}

export function formatDayLabel(
	value: DateLike | Empty,
	{ now = Date.now(), locale, timeZone }: { now?: number; locale?: string; timeZone?: string } = {},
) {
	const date = toDate(value);

	if (!date) return emptyValue;

	const today = dayKey(new Date(now), timeZone);
	const day = dayKey(date, timeZone);
	const daysAgo = Math.round((Date.parse(today) - Date.parse(day)) / 86_400_000);

	if (daysAgo >= -1 && daysAgo <= 1) {
		const label = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-daysAgo, "day");

		return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1);
	}

	if (daysAgo > 1 && daysAgo < 7) return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone }).format(date);

	return new Intl.DateTimeFormat(locale, {
		day: "numeric",
		month: "long",
		...(day.slice(0, 4) !== today.slice(0, 4) && { year: "numeric" }),
		timeZone,
	}).format(date);
}

const relativeUnits: [Intl.RelativeTimeFormatUnit, number][] = [
	["year", 365 * 86_400],
	["month", 30 * 86_400],
	["week", 7 * 86_400],
	["day", 86_400],
	["hour", 3_600],
	["minute", 60],
];

export function formatRelative(value: DateLike | Empty, now: number, locale?: string) {
	const date = toDate(value);

	if (!date) return emptyValue;

	const seconds = Math.round((date.getTime() - now) / 1000);
	const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
	const match = relativeUnits.find(([, size]) => Math.abs(seconds) >= size);

	return match ? format.format(Math.round(seconds / match[1]), match[0]) : format.format(0, "second");
}
