import { createLocalStorageBackend } from "../shared/localStorageBackend";
import {
	type AuditAction,
	type AuditEntry,
	type Customer,
	type Invoice,
	me,
	plans,
	type Staff,
	seedBackoffice,
	staffIps,
} from "./data";

const embedded = typeof window !== "undefined" && window.self !== window.top;

const day = 24 * 60 * 60 * 1000;

const store = createLocalStorageBackend({
	namespace: "mantine-blocks:backoffice",
	version: 3,
	seed: seedBackoffice,
	latency: embedded ? 0 : undefined,
});

const customers = store.collection<Customer>("customers");
const auditEvents = store.collection<AuditEntry>("auditEvents");

const audit = (action: AuditAction, customer: Customer, changes: AuditEntry["changes"]) =>
	auditEvents.create({
		at: new Date().toISOString(),
		actorId: me.id,
		action,
		customerId: customer.id,
		customerName: customer.name,
		changes,
		ip: staffIps[me.id],
	});

export const backend = {
	reset: store.reset,
	subscribe: store.subscribe,
	auditEvents,
	invoices: store.collection<Invoice>("invoices"),
	staff: store.collection<Staff>("staff"),
	customers: {
		...customers,
		create: async (values: Partial<Customer>) => {
			const now = Date.now();
			const customer = await customers.create({
				id: `cus_${Math.random().toString(36).slice(2, 8)}`,
				...values,
				status: "trialing",
				mrr: 0,
				createdAt: new Date(now).toISOString(),
				trialEndsAt: new Date(now + 14 * day).toISOString(),
				lastSeenAt: null,
				lastStatementAt: null,
			});

			await audit("customer.created", customer, []);

			return customer;
		},
		/** Writes the change to the audit log, as `action` when it's more than an edit of the details */
		update: async (id: string | number, values: Partial<Customer>, action: AuditAction = "details.changed") => {
			const before = await customers.one(id);
			const changed = { ...values };
			const plan = changed.plan ?? before.plan;
			const seats = changed.seats ?? before.seats;

			if (before.mrr > 0 && (plan !== before.plan || seats !== before.seats))
				changed.mrr = seats * plans[plan].seatPrice;

			const after = await customers.update(id, changed);

			await audit(
				action,
				after,
				(Object.keys(changed) as (keyof Customer)[])
					.filter((field) => before[field] !== after[field])
					.map((field) => ({ field, before: before[field], after: after[field] })),
			);

			return after;
		},
	},
};
