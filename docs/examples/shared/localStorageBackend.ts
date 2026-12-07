import { type FilterNode, matchFilters } from "mantine-blocks/core";

type Id = string | number;

type Stored = { id: Id } & Record<string, unknown>;

export type Target = { ids: Id[] } | { where: FilterNode | undefined };

export interface ListRequest {
	where?: FilterNode;
	sort?: { field: string; direction: "asc" | "desc" };
	page?: number;
	pageSize?: number;
}

/** One kind of record, in the shape a resource's `data` takes, plus the writes the pages call */
export interface Collection<Row> {
	list: (request?: ListRequest) => Promise<{ records: Row[]; total: number }>;
	get: (ids: Id[]) => Promise<Row[]>;
	one: (id: Id) => Promise<Row>;
	create: (values: Partial<Row>) => Promise<Row>;
	update: (id: Id, values: Partial<Row>) => Promise<Row>;
	updateMany: (target: Target, values: Partial<Row>) => Promise<Row[]>;
	remove: (id: Id) => Promise<Row>;
	removeMany: (target: Target) => Promise<Row[]>;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

const httpError = (statusCode: number, message: string) => Object.assign(new Error(message), { statusCode });

function compare(first: unknown, second: unknown) {
	if (first == null || second == null) return Number(first == null) - Number(second == null);
	if (typeof first === "number" && typeof second === "number") return first - second;

	return collator.compare(String(first), String(second));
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
	seed: () => Record<string, object[]>;
	latency?: number | [number, number];
	failureRate?: number;
}) {
	const versionKey = `${namespace}:version`;
	const listeners = new Set<() => void>();

	const changed = () => {
		for (const listener of listeners) listener();
	};

	const write = (name: string, records: object[]) => {
		localStorage.setItem(`${namespace}:${name}`, JSON.stringify(records));
	};

	const seedAll = () => {
		for (const [name, records] of Object.entries(seed())) write(name, records);
		localStorage.setItem(versionKey, String(version));
	};

	const read = (name: string): Stored[] => {
		if (localStorage.getItem(versionKey) !== String(version)) seedAll();

		return JSON.parse(localStorage.getItem(`${namespace}:${name}`) ?? "[]");
	};

	const respond = async <T>(run: () => T) => {
		const [min, max] = typeof latency === "number" ? [latency, latency] : latency;

		await new Promise((resolve) => setTimeout(resolve, min + Math.random() * (max - min)));

		if (Math.random() < failureRate) throw httpError(503, "The demo backend failed on purpose. Try again.");

		return run();
	};

	const collection = <Row extends object>(name: string): Collection<Row> => {
		const indexOf = (records: Stored[], id: Id) => {
			const index = records.findIndex((record) => String(record.id) === String(id));

			if (index === -1) throw httpError(404, `No ${name} with id ${id}`);

			return index;
		};

		const targets = (target: Target) => {
			if ("where" in target) return (record: Stored) => matchFilters(record, target.where);

			const wanted = new Set(target.ids.map(String));

			return (record: Stored) => wanted.has(String(record.id));
		};

		const save = (records: Stored[]) => {
			write(name, records);
			changed();
		};

		const all = {
			list: ({ where, sort, page, pageSize }: ListRequest = {}) =>
				respond(() => {
					const sign = sort?.direction === "desc" ? -1 : 1;
					const records = read(name).filter((record) => matchFilters(record, where));

					if (sort) records.sort((first, second) => sign * compare(first[sort.field], second[sort.field]));

					return {
						records: page && pageSize ? records.slice((page - 1) * pageSize, page * pageSize) : records,
						total: records.length,
					};
				}),

			get: (ids: Id[]) => respond(() => read(name).filter(targets({ ids }))),

			one: (id: Id) =>
				respond(() => {
					const records = read(name);

					return records[indexOf(records, id)];
				}),

			create: (values: object) =>
				respond(() => {
					const records = read(name);
					const record = { id: Math.max(0, ...records.map((item) => Number(item.id) || 0)) + 1, ...values };

					save([...records, record]);

					return record;
				}),

			update: (id: Id, values: object) =>
				respond(() => {
					const records = read(name);
					const index = indexOf(records, id);
					const record = { ...records[index], ...values } as Stored;

					records[index] = record;
					save(records);

					return record;
				}),

			updateMany: (target: Target, values: object) =>
				respond(() => {
					const matching = targets(target);
					const records = read(name);
					const next = records.map((record) => (matching(record) ? { ...record, ...values } : record));

					save(next);

					return next.filter((record, index) => record !== records[index]);
				}),

			remove: (id: Id) =>
				respond(() => {
					const records = read(name);
					const [removed] = records.splice(indexOf(records, id), 1);

					save(records);

					return removed;
				}),

			removeMany: (target: Target) =>
				respond(() => {
					const matching = targets(target);
					const records = read(name);

					save(records.filter((record) => !matching(record)));

					return records.filter(matching);
				}),
		};

		return all as unknown as Collection<Row>;
	};

	const reset = () => {
		seedAll();
		changed();
	};

	/** Runs after each write, to refetch what the app shows */
	const subscribe = (listener: () => void) => {
		listeners.add(listener);

		return () => {
			listeners.delete(listener);
		};
	};

	return { collection, reset, subscribe };
}
