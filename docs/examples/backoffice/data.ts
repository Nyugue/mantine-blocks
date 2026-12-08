import { createRandom } from "../shared/random";

export interface Staff {
	id: string;
	name: string;
	email: string;
}

export type Plan = "starter" | "team" | "business";

export type CustomerStatus = "trialing" | "active" | "past_due" | "canceled";

export interface Customer {
	id: string;
	name: string;
	email: string;
	country: string;
	plan: Plan;
	status: CustomerStatus;
	seats: number;
	/** Monthly revenue, in cents of euro */
	mrr: number;
	ownerId: string;
	createdAt: string;
	trialEndsAt: string | null;
	lastSeenAt: string | null;
	lastStatementAt: string | null;
	taxExempt: boolean;
	taxCertificate: string | null;
}

export interface Invoice {
	id: string;
	customerId: string;
	/** The plan billed */
	plan: Plan;
	number: string;
	issuedAt: string;
	amount: number;
	currency: string;
	status: "paid" | "due" | "overdue";
	href: string;
}

export type AuditAction =
	| "subscription.canceled"
	| "trial.extended"
	| "statement.sent"
	| "plan.changed"
	| "owner.changed"
	| "payment.failed"
	| "customer.created"
	| "details.changed";

export interface AuditEntry {
	id: number;
	at: string;
	/** A staff member, or "billing" for the billing job */
	actorId: string;
	action: AuditAction;
	customerId: string;
	/** The customer's name at the time */
	customerName: string;
	changes: { field: string; before: unknown; after: unknown }[];
	/** Null for the billing job */
	ip: string | null;
}

export const plans: Record<Plan, { label: string; seatPrice: number }> = {
	starter: { label: "Starter", seatPrice: 500 },
	team: { label: "Team", seatPrice: 1000 },
	business: { label: "Business", seatPrice: 2000 },
};

export const customerStatuses: Record<CustomerStatus, string> = {
	trialing: "Trial",
	active: "Active",
	past_due: "Past due",
	canceled: "Canceled",
};

export const invoiceStatuses = { paid: "Paid", due: "Due", overdue: "Overdue" };

export const auditActions: Record<AuditAction, string> = {
	"subscription.canceled": "Canceled the subscription",
	"trial.extended": "Extended the trial",
	"statement.sent": "Sent a statement",
	"plan.changed": "Changed the plan",
	"owner.changed": "Changed the owner",
	"payment.failed": "Marked the account past due",
	"customer.created": "Created the customer",
	"details.changed": "Edited the details",
};

export const countries = ["FR", "DE", "GB", "US", "ES", "NL", "SE"];

const staff: Staff[] = [
	{ id: "stf_1", name: "Hana Kobayashi", email: "hana@example.com" },
	{ id: "stf_2", name: "Mateo Rossi", email: "mateo@example.com" },
	{ id: "stf_3", name: "Priya Nair", email: "priya@example.com" },
];

export const me = staff[0] as Staff;

export const staffIps: Record<string, string> = { stf_1: "203.0.113.24", stf_2: "203.0.113.81", stf_3: "198.51.100.7" };

const lowerPlan: Partial<Record<Plan, Plan>> = { team: "starter", business: "team" };

const firstWords = [
	"Acme",
	"Orbit",
	"Kestrel",
	"Bluebird",
	"Cedar",
	"Harbor",
	"Juniper",
	"Lumen",
	"Meridian",
	"Nimbus",
	"Pioneer",
	"Quarry",
	"Riverstone",
	"Summit",
	"Tidal",
	"Vantage",
	"Willow",
	"Zephyr",
];

const lastWords = [
	"Logistics",
	"Foods",
	"Labs",
	"Studio",
	"Health",
	"Partners",
	"Systems",
	"Works",
	"Analytics",
	"Freight",
];

const hour = 60 * 60 * 1000;
const day = 24 * hour;

const idOf = (random: ReturnType<typeof createRandom>) =>
	Array.from({ length: 6 }, () => "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[random.int(0, 54)]).join(
		"",
	);

export function seedBackoffice(now = Date.now()) {
	const random = createRandom(7);

	const names = random.sample(
		firstWords.flatMap((first) => lastWords.map((last) => `${first} ${last}`)),
		48,
	);

	const customers: Customer[] = names.map((name) => {
		const status = random.weighted<CustomerStatus>([
			["trialing", 6],
			["active", 30],
			["past_due", 5],
			["canceled", 7],
		]);
		const plan = random.weighted<Plan>([
			["starter", 5],
			["team", 4],
			["business", 2],
		]);
		const seats = random.int(2, plan === "business" ? 80 : 25);
		const createdAt = now - (status === "trialing" ? random.int(1, 13) : random.int(20, 700)) * day;

		return {
			id: `cus_${idOf(random)}`,
			name,
			email: `billing@${name.toLowerCase().replace(/\s+/g, "")}.example`,
			country: random.pick(countries),
			plan,
			status,
			seats,
			mrr: status === "active" || status === "past_due" ? seats * plans[plan].seatPrice : 0,
			ownerId: random.pick(staff).id,
			createdAt: new Date(createdAt).toISOString(),
			trialEndsAt: status === "trialing" ? new Date(createdAt + 14 * day).toISOString() : null,
			lastSeenAt: status === "canceled" ? null : new Date(now - random.int(1, 20 * 24) * 60 * 60 * 1000).toISOString(),
			lastStatementAt: null,
			taxExempt: false,
			taxCertificate: null,
		};
	});

	let number = 1000;

	const invoices: Invoice[] = customers
		.filter((customer) => customer.mrr > 0)
		.flatMap((customer) => {
			const months = Math.min(6, Math.floor((now - Date.parse(customer.createdAt)) / (30 * day)));

			return Array.from({ length: months }, (_, index) => {
				const latest = index === 0;
				number += 1;

				return {
					id: `inv_${idOf(random)}`,
					customerId: customer.id,
					plan: customer.plan,
					number: `INV-${number}`,
					issuedAt: new Date(now - (index * 30 + random.int(1, 20)) * day).toISOString(),
					amount: customer.mrr,
					currency: "EUR",
					status: latest && customer.status === "past_due" ? "overdue" : latest && random.chance(0.3) ? "due" : "paid",
					href: "#",
				};
			});
		});

	const audit: Omit<AuditEntry, "id">[] = [];

	for (const customer of customers) {
		const since = Date.parse(customer.createdAt);
		const later = () => since + random.int(1, Math.max(1, Math.floor((now - since) / hour) - 1)) * hour;
		const log = (action: AuditAction, changes: AuditEntry["changes"], at = later(), actorId = random.pick(staff).id) =>
			audit.push({
				at: new Date(at).toISOString(),
				actorId,
				action,
				customerId: customer.id,
				customerName: customer.name,
				changes,
				ip: staffIps[actorId] ?? null,
			});

		if (customer.status === "canceled")
			log("subscription.canceled", [
				{ field: "status", before: "active", after: "canceled" },
				{ field: "mrr", before: customer.seats * plans[customer.plan].seatPrice, after: 0 },
			]);

		if (customer.status === "past_due")
			log("payment.failed", [{ field: "status", before: "active", after: "past_due" }], later(), "billing");

		if (customer.trialEndsAt && random.chance(0.4)) {
			const before = customer.trialEndsAt;

			customer.trialEndsAt = new Date(Date.parse(before) + 14 * day).toISOString();
			log("trial.extended", [{ field: "trialEndsAt", before, after: customer.trialEndsAt }]);
		}

		const previous = lowerPlan[customer.plan];

		if (customer.mrr > 0 && previous && random.chance(0.4))
			log("plan.changed", [
				{ field: "plan", before: previous, after: customer.plan },
				{ field: "mrr", before: customer.seats * plans[previous].seatPrice, after: customer.mrr },
			]);

		if (random.chance(0.3))
			log("owner.changed", [
				{
					field: "ownerId",
					before: random.pick(staff.filter((member) => member.id !== customer.ownerId)).id,
					after: customer.ownerId,
				},
			]);

		if (customer.mrr > 0 && random.chance(0.4)) {
			const at = later();

			customer.lastStatementAt = new Date(at).toISOString();
			log("statement.sent", [{ field: "lastStatementAt", before: null, after: customer.lastStatementAt }], at);
		}
	}

	const auditEvents: AuditEntry[] = audit
		.sort((first, second) => first.at.localeCompare(second.at))
		.map((entry, index) => ({ id: index + 1, ...entry }));

	return { staff, customers, invoices, auditEvents };
}
