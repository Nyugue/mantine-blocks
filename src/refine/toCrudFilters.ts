import type { CrudFilter, CrudFilters, LogicalFilter } from "@refinedev/core";
import dayjs from "dayjs";
import type { ResolveDateRangeOptions } from "../core/dateRange.js";
import { type FieldDefinition, type FilterCondition, type FilterNode, resolveFilters } from "../core/filters.js";

export interface ToCrudFiltersOptions extends Partial<ResolveDateRangeOptions> {
	/** Fields whose `type` is `"date"` get their ranges as days. Other date ranges become UTC instants. */
	fields?: Pick<FieldDefinition, "name" | "type">[];
}

const operators = {
	contains: "contains",
	is: "eq",
	isNot: "ne",
	greaterThan: "gt",
	lessThan: "lt",
	isAnyOf: "in",
	isNoneOf: "nin",
} as const;

const startOfDay = (day: string, timeZone: string | undefined) =>
	(timeZone ? dayjs.tz(day, timeZone) : dayjs(day)).toISOString();

const nextDay = (day: string) => dayjs(day).add(1, "day").format("YYYY-MM-DD");

const isInstant = (value: string) => value.includes("T");

const dayOf = (instant: string, timeZone: string | undefined) =>
	(timeZone ? dayjs(instant).tz(timeZone) : dayjs(instant)).format("YYYY-MM-DD");

function conditionFilters(
	{ field, operator, value }: FilterCondition,
	{ fields, timeZone }: ToCrudFiltersOptions,
): LogicalFilter[] {
	switch (operator) {
		case "isTrue":
			return [{ field, operator: "eq", value: true }];
		case "isFalse":
			return [{ field, operator: "ne", value: true }];
		case "between": {
			const [min, max] = value as [number | null, number | null];

			return [
				...(min == null ? [] : [{ field, operator: "gte" as const, value: min }]),
				...(max == null ? [] : [{ field, operator: "lte" as const, value: max }]),
			];
		}
		case "within": {
			const { from, to } = value as { from?: string; to?: string };

			if (fields?.find(({ name }) => name === field)?.type === "date") {
				const day = (value: string) => (isInstant(value) ? dayOf(value, timeZone) : value);

				return [
					...(from ? [{ field, operator: "gte" as const, value: day(from) }] : []),
					...(to ? [{ field, operator: "lte" as const, value: day(to) }] : []),
				];
			}

			return [
				...(from
					? [{ field, operator: "gte" as const, value: isInstant(from) ? from : startOfDay(from, timeZone) }]
					: []),
				...(to
					? isInstant(to)
						? [{ field, operator: "lte" as const, value: to }]
						: [{ field, operator: "lt" as const, value: startOfDay(nextDay(to), timeZone) }]
					: []),
			];
		}
		default:
			return [{ field, operator: operators[operator], value }];
	}
}

function nodeFilters(node: FilterNode, options: ToCrudFiltersOptions): CrudFilter[] {
	if ("and" in node) return node.and.flatMap((child) => nodeFilters(child, options));
	if (!("or" in node)) return conditionFilters(node, options);

	const value = node.or.map((child): CrudFilter => {
		const filters = nodeFilters(child, options);

		return filters.length === 1 ? (filters[0] as CrudFilter) : { operator: "and", value: filters };
	});

	return [{ operator: "or", value }];
}

/** A filter tree as Refine's `filters`, with relative dates resolved and empty conditions left out */
export function toCrudFilters(where: FilterNode | undefined, options: ToCrudFiltersOptions = {}): CrudFilters {
	const resolved = resolveFilters(where, options);

	return resolved ? nodeFilters(resolved, options) : [];
}
