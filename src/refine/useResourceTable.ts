import {
	type BaseRecord,
	type CrudFilters,
	type HttpError,
	pickDataProvider,
	useDataProvider,
	useList,
	useMeta,
	useResourceParams,
} from "@refinedev/core";
import { useCallback } from "react";
import { type FilterState, useFilterScope, useFilters } from "../shared/filterScope.js";
import type { ViewControls } from "../shared/viewState.js";
import { useFormatSettings } from "../theme/BlocksProvider.js";
import { toCrudFilters } from "./toCrudFilters.js";

export interface UseResourceTableOptions {
	/** The Refine resource. The fields in its `meta.search` are where the scope's search text looks, with `contains`. */
	resource: string;
	/** The page, page size and sort, such as `view.table` from `useUrlViewState` */
	table: Pick<ViewControls["table"], "page" | "pageSize" | "sort">;
}

export interface UseResourceTableResult<Row extends BaseRecord> {
	records: Row[];
	/** How many records match, once loaded */
	total: number | undefined;
	/** Refine's query, for its error, `refetch` and states */
	query: ReturnType<typeof useList<Row, HttpError>>["query"];
	/** `records`, `totalRecords` and `fetching`, for `DataTable` or `RecordTable` */
	props: { records: Row[]; totalRecords: number; fetching: boolean };
	/** The CrudFilters of a filter state, such as a selection's `matching`, for a bulk update */
	filtersOf: (state: FilterState) => CrudFilters;
	/** Every record that matches a filter state, in the table's order, for `ExportDialog` */
	fetchMatching: (matching: FilterState) => Promise<Row[]>;
}

export function useResourceTable<Row extends BaseRecord = BaseRecord>({
	resource,
	table,
}: UseResourceTableOptions): UseResourceTableResult<Row> {
	const state = useFilters();
	const scope = useFilterScope();
	const [{ timeZone }] = useFormatSettings();
	const { resource: item, resources } = useResourceParams({ resource });
	const dataProvider = useDataProvider();
	const getMeta = useMeta();

	const fields = scope?.fields;
	const searchFields: unknown = item?.meta?.search;
	const { sort } = table;

	const filtersOf = useCallback(
		({ search, where }: FilterState): CrudFilters => {
			const text = search.trim();
			const searched =
				text && Array.isArray(searchFields)
					? [
							{
								operator: "or" as const,
								value: searchFields.map((field) => ({
									field: String(field),
									operator: "contains" as const,
									value: text,
								})),
							},
						]
					: [];

			return [...toCrudFilters(where, { fields, timeZone }), ...searched];
		},
		[fields, timeZone, searchFields],
	);

	const sorters = sort ? [{ field: sort.field, order: sort.direction }] : [];

	const { query, result } = useList<Row>({
		resource,
		pagination: { currentPage: table.page, pageSize: table.pageSize },
		sorters,
		filters: filtersOf(state),
	});

	const fetchMatching = useCallback(
		async (matching: FilterState) => {
			const { data } = await dataProvider(
				pickDataProvider(item?.identifier ?? item?.name, undefined, resources),
			).getList<Row>({
				resource: item?.name ?? resource,
				pagination: { mode: "off" },
				sorters: sort ? [{ field: sort.field, order: sort.direction }] : [],
				filters: filtersOf(matching),
				meta: getMeta({ resource: item }),
			});

			return data;
		},
		[dataProvider, item, resources, resource, sort, filtersOf, getMeta],
	);

	return {
		records: result.data,
		total: result.total,
		query,
		props: { records: result.data, totalRecords: result.total ?? 0, fetching: query.isFetching },
		filtersOf,
		fetchMatching,
	};
}
