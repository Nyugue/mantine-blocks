import { parseAsString, useQueryStates } from "nuqs";
import { useMemo } from "react";
import { emptyState, type FilterState } from "../shared/filterScope";
import { filtersFromUrl, filtersParser, filtersToUrl } from "./filterParams";

export function useUrlFilterState(urlKey: string, defaultValue: FilterState = emptyState) {
	const [{ where, search }, setParams] = useQueryStates(
		{ where: filtersParser, search: parseAsString },
		{ history: "replace", urlKeys: { where: urlKey, search: `${urlKey}.search` } },
	);

	const value = useMemo(() => filtersFromUrl(where, search, defaultValue), [search, where, defaultValue]);

	const onChange = useMemo(
		() => (next: FilterState) => setParams(filtersToUrl(next, defaultValue)),
		[setParams, defaultValue],
	);

	return { value, defaultValue, onChange };
}
