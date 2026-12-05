import {
	type BaseKey,
	type BaseRecord,
	type DataProvider,
	type GetOneResponse,
	type IResourceItem,
	type MetaQuery,
	pickDataProvider,
	useDataProvider,
	useMeta,
	useOne,
	useResourceParams,
} from "@refinedev/core";
import { readPath } from "../core/path.js";

interface Batch {
	resource: string;
	meta: MetaQuery;
	waiting: Map<string, { id: BaseKey; request: PromiseWithResolvers<GetOneResponse<BaseRecord>> }>;
}

const batches = new WeakMap<DataProvider, Map<string, Batch>>();

async function flush(dataProvider: DataProvider, { resource, meta, waiting }: Batch) {
	try {
		const { data } = await (dataProvider.getMany as NonNullable<DataProvider["getMany"]>)({
			resource,
			ids: [...waiting.values()].map(({ id }) => id),
			meta,
		});

		for (const [key, { request }] of waiting) {
			const record = data.find((item) => String(item.id) === key);

			if (record) request.resolve({ data: record });
			else request.reject(Object.assign(new Error(`No ${resource} with id ${key}`), { statusCode: 404 }));
		}
	} catch (error) {
		for (const { request } of waiting.values()) request.reject(error);
	}
}

function load(dataProvider: DataProvider, resource: string, meta: MetaQuery, id: BaseKey) {
	let pending = batches.get(dataProvider);

	if (!pending) {
		pending = new Map();
		batches.set(dataProvider, pending);
	}

	let batch = pending.get(resource);

	if (!batch) {
		const created: Batch = { resource, meta, waiting: new Map() };
		const byResource = pending;

		batch = created;
		byResource.set(resource, created);
		setTimeout(() => {
			byResource.delete(resource);
			void flush(dataProvider, created);
		});
	}

	let entry = batch.waiting.get(String(id));

	if (!entry) {
		entry = { id, request: Promise.withResolvers() };
		batch.waiting.set(String(id), entry);
	}

	return entry.request.promise;
}

export function findResource(resources: IResourceItem[], name: string | undefined, id: string) {
	return name === undefined
		? resources.find(({ meta }) => typeof meta?.idPrefix === "string" && id.startsWith(meta.idPrefix))
		: resources.find((item) => item.identifier === name || item.name === name);
}

export function titleOf(resource: IResourceItem | undefined, record: BaseRecord | undefined) {
	const title = resource?.meta?.title === undefined ? undefined : readPath(record, resource.meta.title);

	return (title != null && String(title)) || undefined;
}

export function useResourceRecord(name: string | undefined, id: BaseKey | undefined) {
	const { resources } = useResourceParams();
	const dataProvider = useDataProvider();
	const getMeta = useMeta();

	const key = id === undefined ? "" : String(id);
	const resource = findResource(resources, name, key);
	const identifier = resource?.identifier ?? resource?.name;
	const provider = dataProvider(pickDataProvider(identifier, undefined, resources));

	const { result } = useOne({
		resource: identifier,
		id,
		errorNotification: false,
		queryOptions: {
			enabled: resource?.meta?.title !== undefined && id !== undefined,
			...(resource &&
				id !== undefined &&
				provider.getMany && { queryFn: () => load(provider, resource.name, getMeta({ resource }), id) }),
		},
	});

	return { resource, label: titleOf(resource, result) ?? key };
}
