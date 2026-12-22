import dayjs from "dayjs";
import { type DateRange, previousDateRange, type ResolveDateRangeOptions, resolveDateRange } from "./dateRange";
import { readPath } from "./path";

export type FieldType =
	| "text"
	| "number"
	| "money"
	| "date"
	| "datetime"
	| "enum"
	| "relation"
	| "boolean"
	| "country"
	| "currency"
	| "language"
	| "timezone"
	| "iban"
	| "vat"
	| "siren"
	| "siret"
	| "address"
	| "duration"
	| "longtext"
	| "multienum"
	| "tags"
	| "json"
	| "color"
	| "checkbox"
	| "file"
	| "email"
	| "url"
	| "phone"
	| "time"
	| "multirelation";

export interface FieldDefinition {
	/** The record's key, or a dot path such as "customer.region" */
	name: string;
	/** @default the name in words: "billingEmail" reads "Billing email", "createdAt" "Created date" and "ownerId" "Owner" */
	label?: string;
	type: FieldType | (string & {});
	/** The choices of an enum or a relation. A number stays a number in its inputs and filters. A `color`, such as `"success"`, shows an enum's value as a status badge in it, unless `BlocksProvider`'s `statuses` colour it. A `stage` says where a record with that value is in its life, for views such as mantine-admin-kit's Open. */
	options?: { value: string | number; label: string; color?: string; stage?: Stage }[];
	/** The resource a relation's records come from, for a field type that loads them, such as mantine-admin-kit's */
	resource?: string;
	/** The currency of a money field */
	currency?: string;
	/** Shows an enum's values as status badges, in the colours of `BlocksProvider`'s `statuses` under this name */
	statusNamespace?: string;
	/** The app's backend can sort by it */
	sortable?: boolean;
	/** The app's backend can filter by it, so filter bars, the builder and its column offer it */
	filterable?: boolean;
	/** A form refuses to save without a value */
	required?: boolean;
	/** Under its input in a form, such as what the value is used for */
	description?: string;
	/** In its empty input in a form */
	placeholder?: string;
	/** A form shows it without letting it change, and `RecordDetails` doesn't edit it in place */
	disabled?: boolean;
	/** The lowest number or the earliest date its input takes */
	min?: number | string | Date;
	/** The highest number or the latest date its input takes */
	max?: number | string | Date;
	/** The files a file input offers, such as "application/pdf" */
	accept?: string;
	/** A form shows, checks and saves it only while this returns true for its values */
	// biome-ignore lint/suspicious/noExplicitAny: the values of any fields
	visibleWhen?: (values: Record<string, any>) => boolean;
}

/** Where a record is in its life: not started, under way, finished, or dropped */
export type Stage = "todo" | "started" | "done" | "canceled";

export type FilterOperator =
	| "contains"
	| "is"
	| "isNot"
	| "greaterThan"
	| "lessThan"
	| "between"
	| "within"
	| "isAnyOf"
	| "isNoneOf"
	| "isTrue"
	| "isFalse"
	| "isEmpty"
	| "isNotEmpty";

export type FilterValue = string | number | [number | null, number | null] | (string | number)[] | DateRange | null;

export interface FilterCondition {
	field: string;
	operator: FilterOperator;
	value?: FilterValue;
}

export type FilterGroup = { and: FilterNode[] } | { or: FilterNode[] };

export type FilterNode = FilterCondition | FilterGroup;

export const fieldOperators: Record<FieldType, FilterOperator[]> = {
	text: ["contains", "is", "isNot", "isEmpty", "isNotEmpty"],
	number: ["is", "greaterThan", "lessThan", "between", "isEmpty", "isNotEmpty"],
	money: ["is", "greaterThan", "lessThan", "between", "isEmpty", "isNotEmpty"],
	date: ["within"],
	datetime: ["within"],
	enum: ["isAnyOf", "isNoneOf", "isEmpty", "isNotEmpty"],
	relation: ["isAnyOf", "isNoneOf", "isEmpty", "isNotEmpty"],
	boolean: ["isTrue", "isFalse"],
	country: ["isAnyOf", "isNoneOf", "isEmpty", "isNotEmpty"],
	currency: ["isAnyOf", "isNoneOf", "isEmpty", "isNotEmpty"],
	language: ["isAnyOf", "isNoneOf", "isEmpty", "isNotEmpty"],
	timezone: ["isAnyOf", "isNoneOf", "isEmpty", "isNotEmpty"],
	iban: ["is", "isNot", "isEmpty", "isNotEmpty"],
	vat: ["is", "isNot", "isEmpty", "isNotEmpty"],
	siren: ["is", "isNot", "isEmpty", "isNotEmpty"],
	siret: ["is", "isNot", "isEmpty", "isNotEmpty"],
	address: ["contains", "isEmpty", "isNotEmpty"],
	duration: ["is", "greaterThan", "lessThan", "between", "isEmpty", "isNotEmpty"],
	longtext: ["contains", "isEmpty", "isNotEmpty"],
	multienum: ["isAnyOf", "isNoneOf", "isEmpty", "isNotEmpty"],
	tags: [],
	json: [],
	color: [],
	checkbox: ["isTrue", "isFalse"],
	file: [],
	email: ["contains", "is", "isNot", "isEmpty", "isNotEmpty"],
	url: ["contains", "is", "isNot", "isEmpty", "isNotEmpty"],
	phone: ["contains", "is", "isNot", "isEmpty", "isNotEmpty"],
	time: [],
	multirelation: ["isAnyOf", "isNoneOf", "isEmpty", "isNotEmpty"],
};

const wordsOf = (name: string) =>
	name
		.replace(/([a-z0-9])([A-Z])/g, "$1 $2")
		.replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
		.split(/[\s._-]+/)
		.filter(Boolean)
		.map((word) => (/^[A-Z0-9]{2,}$/.test(word) ? word : word.toLowerCase()));

const sentence = (words: string[]) => {
	const text = words.join(" ");

	return text.charAt(0).toUpperCase() + text.slice(1);
};

/** A technical value in words: "timed_out" reads "Timed out" and "billingEmail" "Billing email" */
export const humanize = (value: string) => sentence(wordsOf(/[a-z]/.test(value) ? value : value.toLowerCase()));

/** A field's label, or its name in words with a trailing "at" read as "date" and a trailing "id" left out */
export function fieldLabel({ name, label }: Pick<FieldDefinition, "name" | "label">) {
	if (label !== undefined) {
		return label;
	}

	const words = wordsOf(name);
	const last = words.at(-1);

	if (words.length > 1 && last === "at") {
		words[words.length - 1] = "date";
	}

	if (words.length > 1 && last === "id") {
		words.pop();
	}

	return sentence(words);
}

export const isEmptyGroup = (node: FilterNode) =>
	("and" in node && node.and.length === 0) || ("or" in node && node.or.length === 0);

const isRelative = (range: object) => "last" in range || "current" in range || "previous" in range || "before" in range;

const takesNoValue = (operator: FilterOperator) =>
	operator === "isTrue" || operator === "isFalse" || operator === "isEmpty" || operator === "isNotEmpty";

const isBlank = (value: unknown) => value == null || value === "" || (Array.isArray(value) && value.length === 0);

export function isEmptyCondition({ operator, value }: FilterCondition) {
	if (takesNoValue(operator)) {
		return false;
	}

	if (value == null || value === "") {
		return true;
	}

	if (Array.isArray(value)) {
		return operator === "between" ? value.every((end) => end == null) : value.length === 0;
	}

	if (typeof value === "object") {
		return !isRelative(value) && !("from" in value && value.from) && !("to" in value && value.to);
	}

	return false;
}

export function resolveFilters(
	where: FilterNode | undefined,
	{ now = Date.now(), ...options }: Partial<ResolveDateRangeOptions> = {},
): FilterNode | undefined {
	if (!where) {
		return undefined;
	}

	if ("and" in where || "or" in where) {
		const conjunction = "and" in where ? "and" : "or";
		const children = ("and" in where ? where.and : where.or).flatMap(
			(child) => resolveFilters(child, { now, ...options }) ?? [],
		);

		return children.length > 0 ? ({ [conjunction]: children } as FilterGroup) : undefined;
	}

	if (isEmptyCondition(where)) {
		return undefined;
	}

	return where.operator === "within"
		? { ...where, value: resolveDateRange(where.value as DateRange, { now, ...options }) }
		: where;
}

function hasDateRange(node: FilterNode): boolean {
	if ("and" in node) {
		return node.and.some(hasDateRange);
	}

	if ("or" in node) {
		return node.or.some(hasDateRange);
	}

	return node.operator === "within" && !isEmptyCondition(node);
}

function shiftBack(node: FilterNode, options: ResolveDateRangeOptions): FilterNode | undefined {
	if ("and" in node || "or" in node) {
		const children = ("and" in node ? node.and : node.or).map((child) => shiftBack(child, options));

		if (children.includes(undefined)) {
			return undefined;
		}

		return { ["and" in node ? "and" : "or"]: children } as FilterGroup;
	}

	if (node.operator !== "within" || isEmptyCondition(node)) {
		return node;
	}

	const value = previousDateRange(node.value as DateRange, options);

	return value && { ...node, value };
}

export function previousPeriod(
	where: FilterNode | undefined,
	{ now = Date.now(), ...options }: Partial<ResolveDateRangeOptions> = {},
): FilterNode | undefined {
	if (!where || !hasDateRange(where)) {
		return undefined;
	}

	const shifted = shiftBack(where, { now, ...options });

	return shifted && resolveFilters(shifted, { now, ...options });
}

const sameText = (actual: unknown, expected: unknown) =>
	typeof actual === "string" && typeof expected === "string"
		? actual.toLowerCase() === expected.toLowerCase()
		: actual === expected;

function listOf(actual: unknown): unknown[] {
	if (Array.isArray(actual)) {
		return actual;
	}

	return actual == null ? [] : [actual];
}

const ids = (actual: unknown) =>
	listOf(actual).map((item) =>
		typeof item === "object" && item !== null && "id" in item ? String(item.id) : String(item),
	);

function dayOf(actual: unknown, timeZone: string | undefined) {
	if (typeof actual === "string" && /^\d{4}-\d{2}-\d{2}$/.test(actual)) {
		return actual;
	}

	const date = dayjs(actual as Date | string | number);

	if (actual == null || !date.isValid()) {
		return undefined;
	}

	return (timeZone ? date.tz(timeZone) : date).format("YYYY-MM-DD");
}

const searchText = (actual: unknown) =>
	typeof actual === "object" && actual?.constructor === Object
		? Object.values(actual).filter(Boolean).join(" ")
		: String(actual ?? "");

function matchCondition(actual: unknown, { operator, value }: FilterCondition, timeZone: string | undefined) {
	switch (operator) {
		case "contains":
			return searchText(actual).toLowerCase().includes(String(value).toLowerCase());
		case "is":
			return sameText(actual, value);
		case "isNot":
			return !sameText(actual, value);
		case "greaterThan":
			return typeof actual === "number" && actual > Number(value);
		case "lessThan":
			return typeof actual === "number" && actual < Number(value);

		case "between": {
			const [min, max] = value as [number | null, number | null];

			return typeof actual === "number" && (min == null || actual >= min) && (max == null || actual <= max);
		}

		case "within": {
			const { from, to } = value as { from?: string; to?: string };

			if (from?.includes("T") || to?.includes("T")) {
				const time = dayjs(actual as Date | string | number);

				return actual != null && time.isValid() && (!from || !time.isBefore(from)) && (!to || !time.isAfter(to));
			}

			const day = dayOf(actual, timeZone);

			return day !== undefined && (!from || day >= from) && (!to || day <= to);
		}

		case "isAnyOf":
			return ids(actual).some((id) => (value as unknown[]).map(String).includes(id));
		case "isNoneOf":
			return !ids(actual).some((id) => (value as unknown[]).map(String).includes(id));
		case "isTrue":
			return actual === true;
		case "isFalse":
			return actual !== true;
		case "isEmpty":
			return isBlank(actual);
		case "isNotEmpty":
			return !isBlank(actual);
	}
}

function matches(record: object, node: FilterNode, timeZone: string | undefined): boolean {
	if ("and" in node) {
		return node.and.every((child) => matches(record, child, timeZone));
	}

	if ("or" in node) {
		return node.or.some((child) => matches(record, child, timeZone));
	}

	return matchCondition(readPath(record, node.field), node, timeZone);
}

export function matchFilters(
	record: object,
	where: FilterNode | undefined,
	options: Partial<ResolveDateRangeOptions> = {},
) {
	const resolved = resolveFilters(where, options);

	return resolved === undefined || matches(record, resolved, options.timeZone);
}

export const encodeFilters = (where: FilterNode | undefined) => (where ? JSON.stringify(where) : "");

const units = (list: readonly string[]) => (unit: unknown) => list.includes(unit as string);

const isDay = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

function isDateRange(value: unknown): boolean {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		return false;
	}

	const range = value as Record<string, unknown>;

	if ("last" in range) {
		return typeof range.last === "number" && units(["minute", "hour", "day", "week", "month"])(range.unit);
	}

	if ("current" in range) {
		return units(["day", "week", "month", "quarter", "year"])(range.current);
	}

	if ("previous" in range) {
		return units(["day", "week", "month", "quarter", "year"])(range.previous);
	}

	if ("before" in range) {
		const period = range.before as Record<string, unknown>;

		return (
			isDateRange(period) &&
			("last" in period || "current" in period || "previous" in period) &&
			period.unit !== "minute" &&
			period.unit !== "hour"
		);
	}

	return (range.from === undefined || isDay(range.from)) && (range.to === undefined || isDay(range.to));
}

const isNumberOrNull = (value: unknown) => value === null || typeof value === "number";

const valueChecks: Record<FilterOperator, (value: unknown) => boolean> = {
	contains: (value) => typeof value === "string",
	is: (value) => typeof value === "string" || typeof value === "number" || typeof value === "boolean",
	isNot: (value) => typeof value === "string" || typeof value === "number" || typeof value === "boolean",
	greaterThan: (value) => typeof value === "number",
	lessThan: (value) => typeof value === "number",
	between: (value) => Array.isArray(value) && value.length === 2 && value.every(isNumberOrNull),
	within: isDateRange,
	isAnyOf: (value) =>
		Array.isArray(value) && value.every((item) => typeof item === "string" || typeof item === "number"),
	isNoneOf: (value) =>
		Array.isArray(value) && value.every((item) => typeof item === "string" || typeof item === "number"),
	isTrue: () => false,
	isFalse: () => false,
	isEmpty: () => false,
	isNotEmpty: () => false,
};

function isFilterNode(node: unknown): node is FilterNode {
	if (typeof node !== "object" || node === null) {
		return false;
	}

	const candidate = node as Record<string, unknown>;

	if ("and" in candidate) {
		return Array.isArray(candidate.and) && candidate.and.every(isFilterNode);
	}

	if ("or" in candidate) {
		return Array.isArray(candidate.or) && candidate.or.every(isFilterNode);
	}

	const check = valueChecks[candidate.operator as FilterOperator];

	return (
		typeof candidate.field === "string" && check !== undefined && (candidate.value == null || check(candidate.value))
	);
}

export function decodeFilters(text: string | null | undefined): FilterNode | undefined {
	if (!text) {
		return undefined;
	}

	try {
		const node: unknown = JSON.parse(text);

		return isFilterNode(node) ? node : undefined;
	} catch {
		return undefined;
	}
}

export function conditionOf(where: FilterNode | undefined, field: string) {
	if (!where) {
		return undefined;
	}

	if ("field" in where) {
		return where.field === field ? where : undefined;
	}

	if ("and" in where) {
		return where.and.find((node): node is FilterCondition => "field" in node && node.field === field);
	}

	return undefined;
}

function withoutField(where: FilterNode | undefined, field: string) {
	if (!where) {
		return [];
	}

	if ("and" in where) {
		return where.and.filter((node) => !("field" in node && node.field === field));
	}

	return "field" in where && where.field === field ? [] : [where];
}

export function withCondition(where: FilterNode | undefined, field: string, condition: FilterCondition | undefined) {
	const others = withoutField(where, field);

	const nodes = condition && !isEmptyCondition(condition) ? [...others, condition] : others;

	return nodes.length > 1 ? { and: nodes } : nodes[0];
}
