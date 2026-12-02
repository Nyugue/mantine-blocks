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

export const countries = ["FR", "DE", "GB", "US", "ES", "NL", "SE"];

const staff: Staff[] = [
	{ id: "stf_1", name: "Hana Kobayashi", email: "hana@example.com" },
	{ id: "stf_2", name: "Mateo Rossi", email: "mateo@example.com" },
	{ id: "stf_3", name: "Priya Nair", email: "priya@example.com" },
];

export const me = staff[0] as Staff;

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

const day = 24 * 60 * 60 * 1000;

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

	return { staff, customers, invoices };
}
