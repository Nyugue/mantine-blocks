import { type CrudFilters, type IResourceItem, useResourceParams } from "@refinedev/core";
import { useCallback } from "react";
import { type FilterState, useFilterScope } from "../shared/filterScope.js";
import { useFormatSettings } from "../theme/BlocksProvider.js";
import { toCrudFilters } from "./toCrudFilters.js";

export interface UseResourceFiltersOptions {
	/** The Refine resource. Its `meta.search` says where search text looks: fields to search with `contains`, or a function from the text to Refine's filters for a backend with its own search. Without it, search looks in the `meta.title` field. */
	resource: string;
}

function searchFilters(resource: IResourceItem | undefined, text: string): CrudFilters {
	const search: unknown = resource?.meta?.search ?? (resource?.meta?.title === undefined ? [] : [resource.meta.title]);

	if (text === "") return [];
	if (typeof search === "function") return search(text);
	if (!Array.isArray(search) || search.length === 0) return [];

	return [
		{ operator: "or", value: search.map((field) => ({ field: String(field), operator: "contains", value: text })) },
	];
}

export function useResourceFilters({ resource }: UseResourceFiltersOptions) {
	const scope = useFilterScope();
	const [{ timeZone }] = useFormatSettings();
	const { resource: item } = useResourceParams({ resource });
	const fields = scope?.fields;

	return useCallback(
		({ search, where }: FilterState): CrudFilters => [
			...toCrudFilters(where, { fields, timeZone }),
			...searchFilters(item, search.trim()),
		],
		[fields, timeZone, item],
	);
}
