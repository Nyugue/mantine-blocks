import { keepPreviousData, type UseQueryResult, useQuery } from "@tanstack/react-query";
import { use, useCallback } from "react";
import { useDashboardRefresh } from "../components/Dashboard/Dashboard.js";
import type { FilterNode } from "../core/filters.js";
import { type FilterState, useFilterScope, useFilters } from "../shared/filterScope.js";
import { type ResourceDefinition, useResourceDefinition } from "../shared/resources.js";
import { ViewContext, type ViewControls } from "../shared/viewState.js";
import { useFormatSettings } from "../theme/BlocksProvider.js";
import { listQuery, loadList, whereOf } from "./resourceData.js";

export interface UseResourceTableOptions {
	/** The name the resource is registered under. Its `search` says where the scope's search text looks. @default the scope's resource */
	resource?: string;
	/** The page, page size and sort, which the `ViewScope` around gives without it */
	table?: Pick<ViewControls["table"], "page" | "pageSize" | "sort">;
	/** Passed to the resource's `data` after its own `params`, such as an option for this list only */
	params?: Record<string, unknown>;
}

export interface UseResourceTableResult<Row> {
	/** The resource's definition, the scope's when the options name none */
	resource: ResourceDefinition<Row>;
	/** The page's records */
	records: Row[];
	/** How many records match, once loaded */
	total: number | undefined;
	/** The query, for its error, `refetch` and states */
	query: UseQueryResult<{ records: Row[]; total: number }>;
	/** `records`, `totalRecords` and `fetching`, for `DataTable` or `RecordTable` */
	props: { records: Row[]; totalRecords: number; fetching: boolean };
	/** A filter state as the condition the resource's `data` gets, such as a selection's `matching`, for a bulk update */
	whereOf: (state: FilterState) => FilterNode | undefined;
	/** Every record that matches a filter state, in the table's order, for `ExportDialog` */
	fetchMatching: (matching: FilterState) => Promise<Row[]>;
}

// biome-ignore lint/suspicious/noExplicitAny: a row of any resource
export function useResourceTable<Row = any>({
	resource: ownResource,
	table: ownTable,
	params,
}: UseResourceTableOptions = {}): UseResourceTableResult<Row> {
	const table = ownTable ?? use(ViewContext)?.table;
	const scope = useFilterScope();
	const resource = ownResource ?? (scope?.resource as ResourceDefinition<Row> | undefined);

	if (!table) throw new Error("useResourceTable needs a table, in its options or from a ViewScope");
	if (!resource) throw new Error("useResourceTable needs a resource, in its options or on the scope around it");

	const state = useFilters();
	const [{ timeZone }] = useFormatSettings();
	const definition = useResourceDefinition<Row>(resource);
	const { sort, page, pageSize } = table;

	const query = useQuery({
		...listQuery(definition, { where: whereOf(definition, state), sort, page, pageSize, params }, timeZone),
		placeholderData: keepPreviousData,
	});

	useDashboardRefresh(query.refetch);

	const conditionOf = useCallback((matching: FilterState) => whereOf(definition, matching), [definition]);

	const fetchMatching = useCallback(
		async (matching: FilterState) =>
			(await loadList(definition, { where: whereOf(definition, matching), sort, params }, timeZone)).records,
		[definition, sort, params, timeZone],
	);

	const records = query.data?.records ?? noRecords;

	return {
		resource: definition,
		records,
		total: query.data?.total,
		query,
		props: { records, totalRecords: query.data?.total ?? 0, fetching: query.isFetching },
		whereOf: conditionOf,
		fetchMatching,
	};
}

// biome-ignore lint/suspicious/noExplicitAny: an empty page of any resource
const noRecords: any[] = [];
