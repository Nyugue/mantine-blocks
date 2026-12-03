import type { CreateParams, DataProvider, UpdateParams } from "@refinedev/core";
import { createLocalStorageBackend } from "../shared/localStorageBackend";
import { type AuditAction, type AuditEntry, type Customer, me, plans, seedBackoffice, staffIps } from "./data";

const embedded = typeof window !== "undefined" && window.self !== window.top;

const day = 24 * 60 * 60 * 1000;

const store = createLocalStorageBackend({
	namespace: "mantine-blocks:backoffice",
	version: 3,
	seed: seedBackoffice,
	latency: embedded ? 0 : undefined,
	search: { customers: ["name", "email", "id"], auditEvents: ["customerName"] },
});

const audit = (action: AuditAction, customer: Customer, changes: AuditEntry["changes"]) =>
	store.dataProvider.create({
		resource: "auditEvents",
		variables: {
			at: new Date().toISOString(),
			actorId: me.id,
			action,
			customerId: customer.id,
			customerName: customer.name,
			changes,
			ip: staffIps[me.id],
		},
	});

export const backend = {
	...store,
	dataProvider: {
		...store.dataProvider,
		create: async (params: CreateParams) => {
			if (params.resource !== "customers") return store.dataProvider.create(params);

			const now = Date.now();
			const result = await store.dataProvider.create<Customer>({
				...params,
				variables: {
					id: `cus_${Math.random().toString(36).slice(2, 8)}`,
					...(params.variables as object),
					status: "trialing",
					mrr: 0,
					createdAt: new Date(now).toISOString(),
					trialEndsAt: new Date(now + 14 * day).toISOString(),
					lastSeenAt: null,
					lastStatementAt: null,
				},
			});

			await audit("customer.created", result.data, []);

			return result;
		},
		update: async (params: UpdateParams) => {
			if (params.resource !== "customers") return store.dataProvider.update(params);

			const { data: before } = await store.dataProvider.getOne<Customer>({ resource: "customers", id: params.id });
			const variables = { ...(params.variables as Partial<Customer>) };
			const plan = variables.plan ?? before.plan;
			const seats = variables.seats ?? before.seats;

			if (before.mrr > 0 && (plan !== before.plan || seats !== before.seats))
				variables.mrr = seats * plans[plan].seatPrice;

			const result = await store.dataProvider.update<Customer>({ ...params, variables });
			const after = result.data;

			await audit(
				params.meta?.action ?? "details.changed",
				after,
				(Object.keys(variables) as (keyof Customer)[])
					.filter((field) => before[field] !== after[field])
					.map((field) => ({ field, before: before[field], after: after[field] })),
			);

			return result;
		},
	} as DataProvider,
};
