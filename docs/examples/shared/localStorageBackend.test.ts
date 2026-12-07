import { beforeEach, expect, it } from "vitest";
import { createLocalStorageBackend } from "./localStorageBackend";

interface Person {
	id: number;
	name: string;
	team: string;
	age: number | null;
	tags: string[];
}

const seeded: Person[] = [
	{ id: 1, name: "Ada", team: "core", age: 36, tags: ["admin", "ops"] },
	{ id: 2, name: "bilal", team: "growth", age: 29, tags: ["ops"] },
	{ id: 3, name: "Chen", team: "core", age: null, tags: [] },
];

function createBackend({ version = 1, failureRate = 0 } = {}) {
	const backend = createLocalStorageBackend({
		namespace: "test",
		version,
		seed: () => ({ people: seeded }),
		latency: 0,
		failureRate,
	});

	return { ...backend, people: backend.collection<Person>("people") };
}

beforeEach(() => localStorage.clear());

it("filters, sorts and paginates like a server", async () => {
	const page = await createBackend().people.list({
		where: {
			and: [
				{ field: "name", operator: "contains", value: "A" },
				{ field: "tags", operator: "isAnyOf", value: ["ops", "admin"] },
			],
		},
		sort: { field: "name", direction: "desc" },
		page: 2,
		pageSize: 1,
	});

	expect(page).toEqual({ records: [seeded[0]], total: 2 });
});

it("matches URL strings against numbers and sorts empty values last", async () => {
	const { records } = await createBackend().people.list({
		where: { field: "id", operator: "isAnyOf", value: ["1", "3"] },
		sort: { field: "age", direction: "asc" },
	});

	expect(records.map((person) => person.name)).toEqual(["Ada", "Chen"]);
});

it("keeps writes until a reset or a new version", async () => {
	await createBackend().people.update("2", { name: "Bilal" });
	expect((await createBackend().people.one(2)).name).toBe("Bilal");

	expect((await createBackend({ version: 2 }).people.one(2)).name).toBe("bilal");
});

it("creates with the next id, deletes and resets", async () => {
	const { people, reset } = createBackend();

	expect(await people.create({ name: "Dana" })).toEqual({ id: 4, name: "Dana" });

	await people.remove(1);
	expect((await people.list()).records.map((person) => person.id)).toEqual([2, 3, 4]);

	reset();
	expect((await people.list()).records.map((person) => person.id)).toEqual([1, 2, 3]);
});

it("writes to every record that matches and tells its subscribers", async () => {
	const { people, subscribe } = createBackend();
	let writes = 0;

	subscribe(() => writes++);

	expect(
		(await people.updateMany({ where: { field: "team", operator: "is", value: "core" } }, { team: "platform" })).map(
			(person) => person.id,
		),
	).toEqual([1, 3]);
	expect((await people.removeMany({ ids: [2] })).map((person) => person.id)).toEqual([2]);
	expect(writes).toBe(2);
});

it("fails like a server", async () => {
	await expect(createBackend().people.one(99)).rejects.toMatchObject({ statusCode: 404 });
	await expect(createBackend({ failureRate: 1 }).people.list()).rejects.toMatchObject({ statusCode: 503 });
});
