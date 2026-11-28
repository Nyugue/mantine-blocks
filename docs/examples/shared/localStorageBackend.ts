import type {
	BaseKey,
	BaseRecord,
	CreateParams,
	CrudFilter,
	CrudSort,
	DataProvider,
	DeleteOneParams,
	GetListParams,
	GetOneParams,
	HttpError,
	UpdateParams,
} from "@refinedev/core";

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

function httpError(statusCode: number, message: string): HttpError {
	return Object.assign(new Error(message), { statusCode });
}

function matches(record: BaseRecord, filter: CrudFilter) {
	switch (filter.operator) {
		case "contains":
			return String(record[filter.field] ?? "")
				.toLowerCase()
				.includes(String(filter.value).toLowerCase());
		case "in":
			return [record[filter.field]].flat().some((item) => [filter.value].flat().map(String).includes(String(item)));
		default:
			throw httpError(400, `The demo backend doesn't support the "${filter.operator}" operator`);
	}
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
}: {
	namespace: string;
	version: number;
	seed: () => Record<string, BaseRecord[]>;
	latency?: number | [number, number];
	failureRate?: number;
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

	const respond = async <T>(run: () => T) => {
		const [min, max] = typeof latency === "number" ? [latency, latency] : latency;

		await new Promise((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));

		if (Math.random() < failureRate) throw httpError(503, "The demo backend failed on purpose. Try again.");

		return run();
	};

	const dataProvider = {
		getApiUrl: () => `localstorage://${namespace}`,

		getList: ({ resource, pagination, filters = [], sorters = [] }: GetListParams) =>
			respond(() => {
				const records = read(resource)
					.filter((record) => filters.every((filter) => matches(record, filter)))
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

		deleteOne: ({ resource, id }: DeleteOneParams) =>
			respond(() => {
				const records = read(resource);
				const [deleted] = records.splice(indexOf(records, resource, id), 1);

				write(resource, records);

				return { data: deleted };
			}),
	} as DataProvider;

	return { dataProvider, reset };
}
