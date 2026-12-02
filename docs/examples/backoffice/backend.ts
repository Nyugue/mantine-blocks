import type { DataProvider, UpdateParams } from "@refinedev/core";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { type Customer, me, seedBackoffice, staffIps } from "./data";

const embedded = typeof window !== "undefined" && window.self !== window.top;

const store = createLocalStorageBackend({
	namespace: "mantine-blocks:backoffice",
	version: 3,
	seed: seedBackoffice,
	latency: embedded ? 0 : undefined,
	search: { customers: ["name", "email", "id"], auditEvents: ["customerName"] },
});

export const backend = {
	...store,
	dataProvider: {
		...store.dataProvider,
		update: async (params: UpdateParams) => {
			if (params.resource !== "customers") return store.dataProvider.update(params);

			const { data: before } = await store.dataProvider.getOne<Customer>({ resource: "customers", id: params.id });
			const result = await store.dataProvider.update<Customer>(params);
			const after = result.data;

			await store.dataProvider.create({
				resource: "auditEvents",
				variables: {
					at: new Date().toISOString(),
					actorId: me.id,
					action: params.meta?.action,
					customerId: after.id,
					customerName: after.name,
					changes: (Object.keys(params.variables as object) as (keyof Customer)[])
						.filter((field) => before[field] !== after[field])
						.map((field) => ({ field, before: before[field], after: after[field] })),
					ip: staffIps[me.id],
				},
			});

			return result;
		},
	} as DataProvider,
};
