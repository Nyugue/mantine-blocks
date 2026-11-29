import { beforeEach, expect, it } from "vitest";
import { createLocalStorageBackend } from "./localStorageBackend";

const people = [
	{ id: 1, name: "Ada", team: "core", age: 36, tags: ["admin", "ops"] },
	{ id: 2, name: "bilal", team: "growth", age: 29, tags: ["ops"] },
	{ id: 3, name: "Chen", team: "core", age: null, tags: [] },
];

function createBackend({ version = 1, failureRate = 0 } = {}) {
	return createLocalStorageBackend({ namespace: "test", version, seed: () => ({ people }), latency: 0, failureRate });
}

beforeEach(() => localStorage.clear());

it("filters, sorts and paginates like a server", async () => {
	const { dataProvider } = createBackend();

	const page = await dataProvider.getList({
		resource: "people",
		meta: {
			where: {
				and: [
					{ field: "name", operator: "contains", value: "A" },
					{ field: "tags", operator: "isAnyOf", value: ["ops", "admin"] },
				],
			},
		},
		sorters: [{ field: "name", order: "desc" }],
		pagination: { currentPage: 2, pageSize: 1 },
	});

	expect(page).toEqual({ data: [people[0]], total: 2 });
});

it("matches URL strings against numbers and sorts empty values last", async () => {
	const { data } = await createBackend().dataProvider.getList({
		resource: "people",
		meta: { where: { field: "id", operator: "isAnyOf", value: ["1", "3"] } },
		sorters: [{ field: "age", order: "asc" }],
	});

	expect(data.map((person) => person.name)).toEqual(["Ada", "Chen"]);
});

it("keeps writes until a reset or a new version", async () => {
	await createBackend().dataProvider.update({ resource: "people", id: "2", variables: { name: "Bilal" } });
	expect((await createBackend().dataProvider.getOne({ resource: "people", id: 2 })).data.name).toBe("Bilal");

	expect((await createBackend({ version: 2 }).dataProvider.getOne({ resource: "people", id: 2 })).data.name).toBe(
		"bilal",
	);
});

it("creates with the next id, deletes and resets", async () => {
	const { dataProvider, reset } = createBackend();

	expect((await dataProvider.create({ resource: "people", variables: { name: "Dana" } })).data).toEqual({
		id: 4,
		name: "Dana",
	});

	await dataProvider.deleteOne({ resource: "people", id: 1 });
	expect((await dataProvider.getList({ resource: "people" })).data.map((person) => person.id)).toEqual([2, 3, 4]);

	reset();
	expect((await dataProvider.getList({ resource: "people" })).data.map((person) => person.id)).toEqual([1, 2, 3]);
});

it("fails like a server", async () => {
	const { dataProvider } = createBackend();

	await expect(dataProvider.getOne({ resource: "people", id: 99 })).rejects.toMatchObject({ statusCode: 404 });
	await expect(
		dataProvider.getList({ resource: "people", filters: [{ field: "age", operator: "gt", value: 30 }] }),
	).rejects.toMatchObject({ statusCode: 400 });
	await expect(createBackend({ failureRate: 1 }).dataProvider.getList({ resource: "people" })).rejects.toMatchObject({
		statusCode: 503,
	});
});
