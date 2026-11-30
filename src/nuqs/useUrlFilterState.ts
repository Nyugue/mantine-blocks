import { createParser, parseAsString, useQueryStates } from "nuqs";
import { useMemo } from "react";
import { decodeFilters, encodeFilters, type FilterNode } from "../core/filters";
import { emptyState, type FilterState } from "../shared/filterScope";

const cleared: FilterNode = { and: [] };

const isCleared = (node: FilterNode) => "and" in node && node.and.length === 0;

const filtersParser = createParser({ parse: (text) => decodeFilters(text) ?? null, serialize: encodeFilters });

export function useUrlFilterState(urlKey: string, defaultValue: FilterState = emptyState) {
	const [{ where, search }, setParams] = useQueryStates(
		{ where: filtersParser, search: parseAsString },
		{ history: "replace", urlKeys: { where: urlKey, search: `${urlKey}.search` } },
	);

	const value = useMemo(
		() => ({
			search: search ?? defaultValue.search,
			where: where === null ? defaultValue.where : isCleared(where) ? undefined : where,
		}),
		[search, where, defaultValue],
	);

	const onChange = useMemo(
		() => (next: FilterState) => {
			setParams({
				where: next.where ?? (defaultValue.where ? cleared : null),
				search: next.search || (defaultValue.search ? "" : null),
			});
		},
		[setParams, defaultValue],
	);

	return { value, onChange };
}
