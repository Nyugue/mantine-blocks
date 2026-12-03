import type {
	BaseKey,
	BaseRecord,
	CreateParams,
	CrudSort,
	DataProvider,
	DeleteManyParams,
	DeleteOneParams,
	GetListParams,
	GetManyParams,
	GetOneParams,
	HttpError,
	MetaQuery,
	UpdateManyParams,
	UpdateParams,
} from "@refinedev/core";
import { type FilterNode, matchFilters } from "mantine-blocks/core";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

function httpError(statusCode: number, message: string): HttpError {
	return Object.assign(new Error(message), { statusCode });
}

function compare(sorters: CrudSort[], a: BaseRecord, b: BaseRecord) {
	for (const { field, order } of sorters) {
		const x = a[field];
		const y = b[field];

		if (x == null && y == null) continue;
		if (x == null || y == null) return x == null ? 1 : -1;

		const result = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y));

		if (result !== 0) return order === "desc" ? -result : result;
	}

	return 0;
}

export function createLocalStorageBackend({
	namespace,
	version,
	seed,
	latency = [150, 450],
	failureRate = 0,
	search = {},
}: {
	namespace: string;
	version: number;
	seed: () => Record<string, BaseRecord[]>;
	latency?: number | [number, number];
	failureRate?: number;
	search?: Record<string, string[]>;
}) {
	const versionKey = `${namespace}:version`;

	const write = (resource: string, records: BaseRecord[]) => {
		localStorage.setItem(`${namespace}:${resource}`, JSON.stringify(records));
	};

	const reset = () => {
		for (const [resource, records] of Object.entries(seed())) write(resource, records);
		localStorage.setItem(versionKey, String(version));
	};

	const read = (resource: string): BaseRecord[] => {
		if (localStorage.getItem(versionKey) !== String(version)) reset();

		return JSON.parse(localStorage.getItem(`${namespace}:${resource}`) ?? "[]");
	};

	const indexOf = (records: BaseRecord[], resource: string, id: BaseKey) => {
		const index = records.findIndex((record) => String(record.id) === String(id));

		if (index === -1) throw httpError(404, `No ${resource} with id ${id}`);

		return index;
	};

	const matches = (resource: string, meta: MetaQuery | undefined) => {
		const query = String(meta?.search ?? "").toLowerCase();
		const found = (record: BaseRecord) =>
			(search[resource] ?? []).some((field) =>
				String(record[field] ?? "")
					.toLowerCase()
					.includes(query),
			);

		return (record: BaseRecord) =>
			(!query || found(record)) && matchFilters(record, meta?.where as FilterNode | undefined);
	};

	const targets = (resource: string, ids: BaseKey[], meta: MetaQuery | undefined) => {
		const wanted = new Set(ids.map(String));

		return ids.length > 0 ? (record: BaseRecord) => wanted.has(String(record.id)) : matches(resource, meta);
	};

	const respond = async <T>(run: () => T) => {
		const [min, max] = typeof latency === "number" ? [latency, latency] : latency;

		await new Promise((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));

		if (Math.random() < failureRate) throw httpError(503, "The demo backend failed on purpose. Try again.");

		return run();
	};

	const dataProvider = {
		getApiUrl: () => `localstorage://${namespace}`,

		getList: ({ resource, pagination, filters = [], sorters = [], meta }: GetListParams) =>
			respond(() => {
				if (filters.length > 0) throw httpError(400, "The demo backend reads its conditions from meta.where");

				const records = read(resource)
					.filter(matches(resource, meta))
					.sort((a, b) => compare(sorters, a, b));

				const { currentPage = 1, pageSize = 10, mode = "server" } = pagination ?? {};

				return {
					data: mode === "server" ? records.slice((currentPage - 1) * pageSize, currentPage * pageSize) : records,
					total: records.length,
				};
			}),

		getOne: ({ resource, id }: GetOneParams) =>
			respond(() => {
				const records = read(resource);

				return { data: records[indexOf(records, resource, id)] };
			}),

		getMany: ({ resource, ids }: GetManyParams) =>
			respond(() => {
				const wanted = new Set(ids.map(String));

				return { data: read(resource).filter((record) => wanted.has(String(record.id))) };
			}),

		create: ({ resource, variables }: CreateParams) =>
			respond(() => {
				const records = read(resource);
				const record = { id: Math.max(0, ...records.map((item) => Number(item.id) || 0)) + 1, ...variables };

				write(resource, [...records, record]);

				return { data: record };
			}),

		update: ({ resource, id, variables }: UpdateParams) =>
			respond(() => {
				const records = read(resource);
				const index = indexOf(records, resource, id);

				records[index] = { ...records[index], ...variables };
				write(resource, records);

				return { data: records[index] };
			}),

		updateMany: ({ resource, ids, variables, meta }: UpdateManyParams) =>
			respond(() => {
				const target = targets(resource, ids, meta);
				const records = read(resource);
				const next = records.map((record) => (target(record) ? { ...record, ...variables } : record));

				write(resource, next);

				return { data: next.filter((record, index) => record !== records[index]) };
			}),

		deleteOne: ({ resource, id }: DeleteOneParams) =>
			respond(() => {
				const records = read(resource);
				const [deleted] = records.splice(indexOf(records, resource, id), 1);

				write(resource, records);

				return { data: deleted };
			}),

		deleteMany: ({ resource, ids, meta }: DeleteManyParams) =>
			respond(() => {
				const target = targets(resource, ids, meta);
				const records = read(resource);

				write(
					resource,
					records.filter((record) => !target(record)),
				);

				return { data: records.filter(target) };
			}),
	} as DataProvider;

	return { dataProvider, reset };
}
