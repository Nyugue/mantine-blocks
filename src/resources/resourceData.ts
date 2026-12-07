import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { type FilterNode, matchFilters, resolveFilters } from "../core/filters.js";
import { readPath } from "../core/path.js";
import type { FilterState } from "../shared/filterScope.js";
import { type RecordId, type ResourceDefinition, type ResourceListRequest, useResources } from "../shared/resources.js";
import { useFormatSettings } from "../theme/BlocksProvider.js";

/** The cache key of everything the blocks loaded, or of one resource, for `queryClient.invalidateQueries` */
export const resourceKey = (resource?: string) =>
	resource === undefined ? ["mantine-blocks"] : ["mantine-blocks", resource];

/** Refetches what the blocks show of a resource, or of all of them, after a change made elsewhere */
export const invalidateResource = (queryClient: QueryClient, resource?: string) =>
	queryClient.invalidateQueries({ queryKey: resourceKey(resource) });

/** Refetches resources after a write, each once its `data.refetchDelay` has passed */
export function useRefetch() {
	const queryClient = useQueryClient();
	const resources = useResources();

	return useCallback(
		(names: string[]) =>
			Promise.all(
				names.map(async (name) => {
					const delay = resources.find((resource) => resource.name === name)?.data?.refetchDelay;

					if (delay) await new Promise((resolve) => setTimeout(resolve, delay));

					await invalidateResource(queryClient, name);
				}),
			),
		[queryClient, resources],
	);
}

function searchCondition({ search, title }: ResourceDefinition, text: string): FilterNode | undefined {
	const fields = search ?? (title === undefined ? [] : [title]);

	if (text === "") return undefined;
	if (typeof fields === "function") return fields(text);
	if (fields.length === 0) return undefined;

	return { or: fields.map((field) => ({ field, operator: "contains", value: text })) };
}

/** A filter state as one condition: its tree and, through the resource's `search`, its text */
export function whereOf(definition: ResourceDefinition, { search, where }: FilterState): FilterNode | undefined {
	const nodes = [where, searchCondition(definition, search.trim())].filter((node) => node !== undefined);

	return nodes.length > 1 ? { and: nodes } : nodes[0];
}

const compare = (first: unknown, second: unknown) => {
	if (first == null || second == null) return Number(first == null) - Number(second == null);
	if (typeof first === "number" && typeof second === "number") return first - second;

	return String(first).localeCompare(String(second), undefined, { numeric: true });
};

export type ListRequest = Omit<ResourceListRequest, "signal">;

export async function loadList<Row>(
	{ name, data, params: own }: ResourceDefinition<Row>,
	{ where: raw, sort, page, pageSize, params: extra }: ListRequest,
	timeZone: string | undefined,
	signal?: AbortSignal,
) {
	const where = resolveFilters(raw, { timeZone });
	const params = own || extra ? { ...own, ...extra } : undefined;

	if (data?.list) return data.list({ where, sort, page, pageSize, params, signal });
	if (!data?.all) throw new Error(`The resource ${name} needs data.list or data.all to load its records`);

	const matching = (await data.all({ params, signal })).filter((record) =>
		matchFilters(record as object, where, { timeZone }),
	);
	const sign = sort?.direction === "desc" ? -1 : 1;
	const sorted = sort
		? matching.toSorted((first, second) => sign * compare(readPath(first, sort.field), readPath(second, sort.field)))
		: matching;
	const start = page && pageSize ? (page - 1) * pageSize : 0;

	return { records: pageSize ? sorted.slice(start, start + pageSize) : sorted, total: sorted.length };
}

export const listQuery = <Row>(definition: ResourceDefinition<Row>, request: ListRequest, timeZone?: string) => ({
	queryKey: [...resourceKey(definition.name), "list", request, timeZone],
	queryFn: ({ signal }: { signal?: AbortSignal }) => loadList(definition, request, timeZone, signal),
});

interface Batch {
	waiting: Map<string, { id: RecordId; request: PromiseWithResolvers<unknown> }>;
}

const batches = new WeakMap<ResourceDefinition, Map<string, Batch>>();

type Params = Record<string, unknown> | undefined;

async function flush({ name, data }: ResourceDefinition, params: Params, { waiting }: Batch) {
	try {
		if (!data?.get) throw new Error(`The resource ${name} needs data.get to load a record by its id`);

		const records = await data.get(
			[...waiting.values()].map(({ id }) => id),
			{ params },
		);

		for (const [key, { request }] of waiting) {
			const record = records.find((item) => String(item?.id) === key);

			if (record) request.resolve(record);
			else request.reject(Object.assign(new Error(`No ${name} with id ${key}`), { statusCode: 404 }));
		}
	} catch (error) {
		for (const { request } of waiting.values()) request.reject(error);
	}
}

function loadRecord(definition: ResourceDefinition, id: RecordId, params: Params) {
	const group = JSON.stringify(params ?? null);
	const ofResource = batches.get(definition) ?? new Map<string, Batch>();
	let batch = ofResource.get(group);

	batches.set(definition, ofResource);

	if (!batch) {
		const created: Batch = { waiting: new Map() };

		batch = created;
		ofResource.set(group, created);
		setTimeout(() => {
			ofResource.delete(group);
			void flush(definition, params, created);
		});
	}

	let entry = batch.waiting.get(String(id));

	if (!entry) {
		entry = { id, request: Promise.withResolvers() };
		batch.waiting.set(String(id), entry);
	}

	return entry.request.promise;
}

export function recordQuery(definition: ResourceDefinition, id: RecordId, extra?: Params) {
	const params = definition.params || extra ? { ...definition.params, ...extra } : undefined;

	return {
		queryKey: [...resourceKey(definition.name), "record", String(id), params],
		// biome-ignore lint/suspicious/noExplicitAny: a record of any resource
		queryFn: () => loadRecord(definition, id, params) as Promise<any>,
	};
}

/** Loads a list or a record through the cache, outside a hook's render */
export function useResourceLoader() {
	const queryClient = useQueryClient();
	const [{ timeZone }] = useFormatSettings();

	return useMemo(
		() => ({
			list: <Row>(definition: ResourceDefinition<Row>, request: ListRequest) =>
				queryClient.fetchQuery(listQuery(definition, request, timeZone)),
			record: (definition: ResourceDefinition, id: RecordId) => queryClient.fetchQuery(recordQuery(definition, id)),
		}),
		[queryClient, timeZone],
	);
}
