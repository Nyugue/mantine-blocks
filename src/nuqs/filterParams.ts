import { createParser } from "nuqs";
import { decodeFilters, encodeFilters, type FilterNode } from "../core/filters";
import type { FilterState } from "../shared/filterScope";

const cleared: FilterNode = { and: [] };

const isCleared = (node: FilterNode) => "and" in node && node.and.length === 0;

export const filtersParser = createParser({ parse: (text) => decodeFilters(text) ?? null, serialize: encodeFilters });

export function filtersFromUrl(where: FilterNode | null, search: string | null, defaultValue: Partial<FilterState>) {
	return {
		search: search ?? defaultValue.search ?? "",
		where: where === null ? defaultValue.where : isCleared(where) ? undefined : where,
	};
}

export function filtersToUrl(next: FilterState, defaultValue: Partial<FilterState>) {
	return {
		where: next.where ?? (defaultValue.where ? cleared : null),
		search: next.search || (defaultValue.search ? "" : null),
	};
}
