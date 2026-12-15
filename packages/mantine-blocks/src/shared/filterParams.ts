import { createParser } from "nuqs";
import { decodeFilters, encodeFilters, type FilterNode, isEmptyGroup } from "../core/filters";
import { type FilterState, sameWhere } from "./filterScope";

export const cleared: FilterNode = { and: [] };

export const filtersParser = createParser({ parse: (text) => decodeFilters(text) ?? null, serialize: encodeFilters });

function whereFromUrl(where: FilterNode | null, defaultWhere: FilterNode | undefined) {
	if (where === null) {
		return defaultWhere;
	}

	return isEmptyGroup(where) ? undefined : where;
}

export function filtersFromUrl(where: FilterNode | null, search: string | null, defaultValue: Partial<FilterState>) {
	return {
		search: search ?? defaultValue.search ?? "",
		where: whereFromUrl(where, defaultValue.where),
	};
}

export function filtersToUrl(next: FilterState, defaultValue: Partial<FilterState>) {
	return {
		where: sameWhere(next.where, defaultValue.where) ? null : (next.where ?? cleared),
		search: next.search === (defaultValue.search ?? "") ? null : next.search,
	};
}
