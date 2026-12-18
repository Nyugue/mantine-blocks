export const emptyValue = "—";

export const tabularStyle = { fontVariantNumeric: "tabular-nums" } as const;

export type DateLike = Date | string | number;

type Empty = null | undefined;

function toDate(value: DateLike | Empty) {
	if (value == null || value === "") {
		return undefined;
	}

	const date = value instanceof Date ? value : new Date(value);

	return Number.isNaN(date.getTime()) ? undefined : date;
}

/** A `YYYY-MM-DD` string is a calendar day, read as UTC midnight: it shows the same day in every time zone */
function zoneOf(value: DateLike | Empty, timeZone?: string) {
	return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? "UTC" : timeZone;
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
	if (!isNumber(amount)) {
		return emptyValue;
	}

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
	if (!isNumber(value)) {
		return emptyValue;
	}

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
		? new Intl.DateTimeFormat(locale, {
				dateStyle: "full",
				timeStyle: "long",
				timeZone: zoneOf(value, timeZone),
			}).format(date)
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
	const zone = zoneOf(value, timeZone);

	if (!date) {
		return emptyValue;
	}

	const twelveHours = new Intl.DateTimeFormat(locale, { hour: "numeric", hourCycle }).resolvedOptions().hour12;

	const time: Intl.DateTimeFormatOptions = {
		hour: twelveHours ? "numeric" : "2-digit",
		minute: "2-digit",
		hourCycle,
	};

	if (dateFormat === "iso" && format !== "time") {
		const day = dayKey(date, zone);

		return format === "date"
			? day
			: `${day} ${new Intl.DateTimeFormat(locale, { ...time, timeZone: zone }).format(date)}`;
	}

	return new Intl.DateTimeFormat(locale, {
		...(format !== "time" && dateFormat !== "iso" && datePartOptions[dateFormat]),
		...(format !== "date" && time),
		timeZone: zone,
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

export function formatPercent(
	value: number | Empty,
	{ decimals, locale, signed = false }: { decimals?: number; locale?: string; signed?: boolean } = {},
) {
	if (!isNumber(value)) {
		return emptyValue;
	}

	return new Intl.NumberFormat(locale, {
		style: "percent",
		signDisplay: signed ? "exceptZero" : "auto",
		minimumFractionDigits: decimals ?? 0,
		maximumFractionDigits: decimals ?? 1,
	}).format(value);
}

export function percentChange(current: number | Empty, previous: number | Empty) {
	if (!isNumber(current) || !isNumber(previous) || previous === 0) {
		return null;
	}

	return (current - previous) / Math.abs(previous);
}

const fileSizeUnits = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

export function formatFileSize(bytes: number | Empty, locale?: string) {
	if (!isNumber(bytes)) {
		return emptyValue;
	}

	const exponent = Math.min(fileSizeUnits.length - 1, bytes > 0 ? Math.floor(Math.log10(bytes) / 3) : 0);
	const value = bytes / 1000 ** exponent;

	return new Intl.NumberFormat(locale, {
		style: "unit",
		unit: fileSizeUnits[exponent],
		unitDisplay: exponent === 0 ? "long" : "short",
		maximumFractionDigits: value < 10 && exponent > 0 ? 1 : 0,
	}).format(value);
}

type DurationUnit = "day" | "hour" | "minute" | "second" | "millisecond";

function formatUnits(parts: [DurationUnit, number][], locale?: string, decimals?: number) {
	return new Intl.ListFormat(locale, { style: "narrow", type: "unit" }).format(
		parts.map(([unit, value]) =>
			new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow", ...fractionDigits(decimals) }).format(
				value,
			),
		),
	);
}

/** Rounds to days and hours, hours and minutes, or minutes */
export function formatDuration(minutes: number | Empty, locale?: string) {
	if (!isNumber(minutes)) {
		return emptyValue;
	}

	const total = Math.round(Math.abs(minutes));
	const days = Math.floor(total / 1440);
	const hours = Math.floor((total % 1440) / 60);

	if (days > 0) {
		return formatUnits(
			[
				["day", days],
				["hour", hours],
			],
			locale,
		);
	}

	if (hours > 0) {
		return formatUnits(
			[
				["hour", hours],
				["minute", total % 60],
			],
			locale,
		);
	}

	return formatUnits([["minute", total]], locale);
}

/** How long something ran: milliseconds under a second, then seconds, then minutes and seconds */
export function formatElapsed(milliseconds: number | Empty, locale?: string) {
	if (!isNumber(milliseconds)) {
		return emptyValue;
	}

	if (milliseconds < 999.5) {
		return formatUnits([["millisecond", Math.round(milliseconds)]], locale);
	}

	if (milliseconds < 10_000) {
		return formatUnits([["second", Math.round(milliseconds / 100) / 10]], locale, 1);
	}

	const seconds = Math.round(milliseconds / 1000);
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);

	if (hours > 0) {
		return formatUnits(
			[
				["hour", hours],
				["minute", minutes],
			],
			locale,
		);
	}

	if (minutes > 0) {
		return formatUnits(
			[
				["minute", minutes],
				["second", seconds % 60],
			],
			locale,
		);
	}

	return formatUnits([["second", seconds]], locale);
}

export function formatTime(value: string | Empty, locale?: string) {
	const [hours, minutes, seconds] = (value ?? "").split(":").map(Number);

	if (!isNumber(hours) || !isNumber(minutes)) {
		return emptyValue;
	}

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

	if (!start || !end) {
		return null;
	}

	return Math.round(
		(Date.parse(dayKey(end, zoneOf(to, timeZone))) - Date.parse(dayKey(start, zoneOf(from, timeZone)))) / 86_400_000,
	);
}

/** Items with an invalid date are left out */
export function groupByDay<Item>(
	items: Item[],
	getDate: (item: Item) => DateLike | Empty,
	{ timeZone }: { timeZone?: string } = {},
) {
	const groups = new Map<string, { day: string; date: Date; items: Item[] }>();

	for (const item of items) {
		const value = getDate(item);
		const date = toDate(value);

		if (!date) {
			continue;
		}

		const day = dayKey(date, zoneOf(value, timeZone));
		const group = groups.get(day);

		if (group) {
			group.items.push(item);
		} else {
			groups.set(day, { day, date, items: [item] });
		}
	}

	return [...groups.values()];
}

export function formatDayLabel(
	value: DateLike | Empty,
	{ now = Date.now(), locale, timeZone }: { now?: number; locale?: string; timeZone?: string } = {},
) {
	const date = toDate(value);
	const zone = zoneOf(value, timeZone);

	if (!date) {
		return emptyValue;
	}

	const today = dayKey(new Date(now), timeZone);
	const day = dayKey(date, zone);
	const daysAgo = Math.round((Date.parse(today) - Date.parse(day)) / 86_400_000);

	if (daysAgo >= -1 && daysAgo <= 1) {
		const label = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(-daysAgo, "day");

		return label.charAt(0).toLocaleUpperCase(locale) + label.slice(1);
	}

	if (daysAgo > 1 && daysAgo < 7) {
		return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: zone }).format(date);
	}

	return new Intl.DateTimeFormat(locale, {
		day: "numeric",
		month: "long",
		...(day.slice(0, 4) !== today.slice(0, 4) && { year: "numeric" }),
		timeZone: zone,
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

export function formatRelative(
	value: DateLike | Empty,
	now: number,
	locale?: string,
	unitDisplay: Intl.RelativeTimeFormatStyle = "long",
) {
	const date = toDate(value);

	if (!date) {
		return emptyValue;
	}

	const seconds = Math.round((date.getTime() - now) / 1000);
	const match = relativeUnits.find(([, size]) => Math.abs(seconds) >= size);
	const [amount, unit]: [number, Intl.RelativeTimeFormatUnit] = match
		? [Math.round(seconds / match[1]), match[0]]
		: [0, "second"];
	const label = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: unitDisplay }).format(amount, unit);

	// Some locales' narrow form is only a sign, such as French's "-42 min": their short one says "il y a 42 min"
	return /^[-+\u2212]/.test(label)
		? new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" }).format(amount, unit)
		: label;
}
