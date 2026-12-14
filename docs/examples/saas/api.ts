import type {
	ApiKey,
	ApiScope,
	ApiScopesValue,
	Invoice,
	MemberRole,
	PricingPlan,
	Run,
	WebhookDelivery,
	WebhookEndpoint,
	WebhookEventType,
	WorkspaceInvite,
	WorkspaceMember,
} from "mantine-saas-kit";

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));
const copy = <T>(value: T): T => structuredClone(value);
const fail = (message: string) => {
	throw new Error(message);
};

const day = 86_400_000;
const now = Date.now();
let nextId = 100;

export const roles: MemberRole[] = [
	{ value: "owner", label: "Owner", disabledReason: "A workspace has one owner, who can hand it over" },
	{ value: "admin", label: "Admin" },
	{ value: "member", label: "Member" },
	{ value: "viewer", label: "Viewer" },
];

export const scopes: ApiScope[] = [
	{ value: "events", label: "Events", group: "Data" },
	{ value: "reports", label: "Reports", group: "Data" },
	{ value: "exports", label: "Exports", group: "Data", readOnly: true },
	{ value: "members", label: "Members", group: "Workspace" },
	{ value: "billing", label: "Billing", group: "Workspace", readOnly: true },
];

export const eventTypes: WebhookEventType[] = [
	{ value: "report.ready", description: "A scheduled report finished" },
	{ value: "export.ready", description: "An export can be downloaded" },
	{ value: "member.joined", description: "Someone accepted an invite" },
	{ value: "invoice.paid", description: "An invoice was paid" },
	{ value: "invoice.payment_failed", description: "A payment didn't go through" },
];

export const plans: PricingPlan[] = [
	{
		id: "starter",
		name: "Starter",
		price: { month: "€19", year: "€15" },
		period: "per month",
		description: "For a first dashboard",
		features: [
			"3 seats",
			"100,000 events a month",
			"30 days of history",
			{ label: "Scheduled reports", included: false },
		],
	},
	{
		id: "pro",
		name: "Pro",
		price: { month: "€49", year: "€39" },
		period: "per month",
		description: "For a team that reports every week",
		features: ["10 seats", "1M events a month", "A year of history", "Scheduled reports"],
		featured: true,
		badge: "Most popular",
	},
	{
		id: "business",
		name: "Business",
		price: { month: "€149", year: "€119" },
		period: "per month",
		description: "For several teams, with single sign-on",
		features: ["Unlimited seats", "10M events a month", "Unlimited history", "Single sign-on"],
	},
];

const planPrices: Record<string, Record<string, number> | undefined> = {
	starter: { month: 1900, year: 18000 },
	pro: { month: 4900, year: 46800 },
	business: { month: 14900, year: 142800 },
};

export const priceOf = (plan: string, interval: string) => planPrices[plan]?.[interval] ?? 0;

const limits: Record<string, { seats: number | null; events: number } | undefined> = {
	starter: { seats: 3, events: 100_000 },
	pro: { seats: 10, events: 1_000_000 },
	business: { seats: null, events: 10_000_000 },
};

export const limitsOf = (plan: string) => limits[plan] ?? { seats: null, events: 0 };

const user = { id: "usr_1", name: "Ada Moreau", email: "ada@northwind.dev" };

const db = {
	members: [
		{ id: "usr_1", user, role: "owner", status: "active", twoStep: true, lastActiveAt: new Date(now) },
		{
			id: "usr_2",
			user: { name: "Bruno Silva", email: "bruno@northwind.dev" },
			role: "admin",
			status: "active",
			twoStep: true,
			lastActiveAt: new Date(now - 2 * 3_600_000),
		},
		{
			id: "usr_3",
			user: { name: "Chloé Martin", email: "chloe@northwind.dev" },
			role: "member",
			status: "active",
			twoStep: false,
			lastActiveAt: new Date(now - 3 * day),
		},
		{
			id: "usr_4",
			user: { name: "Dev Patel", email: "dev@northwind.dev" },
			role: "viewer",
			status: "suspended",
			twoStep: false,
			lastActiveAt: new Date(now - 40 * day),
		},
	] as WorkspaceMember[],
	invites: [{ id: "inv_1", email: "emma@northwind.dev", role: "member" }] as WorkspaceInvite[],
	subscription: {
		plan: "pro",
		interval: "month",
		status: "active",
		renewsAt: new Date(now + 12 * day),
	},
	paymentMethod: {
		type: "card" as const,
		brand: "visa",
		last4: "4242",
		expMonth: 8,
		expYear: 2028,
		holder: "Ada Moreau",
	},
	invoices: [0, 1, 2, 3].map(
		(index): Invoice => ({
			id: 48 - index,
			number: `INV-2026-00${48 - index}`,
			issuedAt: new Date(now - (18 + 30 * index) * day),
			amount: index < 2 ? 4900 : 1900,
			currency: "EUR",
			status: "paid",
		}),
	),
	usage: { seats: 4, events: 812_400 },
	mfa: { enabled: true, recoveryCodes: codes() },
	sessions: [
		{
			id: "ses_1",
			device: "MacBook Pro",
			kind: "desktop" as const,
			browser: "Firefox",
			location: "Lyon, France",
			ip: "92.184.10.4",
			lastActiveAt: new Date(now),
			current: true,
		},
		{
			id: "ses_2",
			device: "iPhone 16",
			kind: "mobile" as const,
			browser: "Safari",
			location: "Lyon, France",
			ip: "92.184.10.31",
			lastActiveAt: new Date(now - 5 * 3_600_000),
		},
		{
			id: "ses_3",
			device: "Windows PC",
			kind: "desktop" as const,
			browser: "Edge",
			location: "Brussels, Belgium",
			ip: "81.240.2.77",
			lastActiveAt: new Date(now - 9 * day),
		},
	],
	apiKeys: [
		{
			id: "key_1",
			name: "Production ingest",
			hint: "nw_live_…7f3a",
			scopes: { events: "write", reports: "read" },
			createdAt: new Date(now - 120 * day),
			lastUsedAt: new Date(now - 60_000),
		},
		{
			id: "key_2",
			name: "Finance export",
			hint: "nw_live_…c2d9",
			scopes: { exports: "read", billing: "read" },
			createdAt: new Date(now - 30 * day),
			lastUsedAt: null,
		},
	] as ApiKey[],
	webhooks: [
		{
			id: "wh_1",
			name: "Slack alerts",
			url: "https://hooks.northwind.dev/slack",
			events: ["report.ready", "invoice.payment_failed"],
			enabled: true,
			lastDeliveryAt: new Date(now - 20 * 60_000),
			lastStatus: "succeeded",
		},
		{
			id: "wh_2",
			url: "https://erp.northwind.dev/billing",
			events: ["invoice.paid"],
			enabled: true,
			lastDeliveryAt: new Date(now - 2 * day),
			lastStatus: "failed",
		},
	] as WebhookEndpoint[],
	deliveries: [
		{
			id: "dlv_3",
			event: "report.ready",
			status: "succeeded",
			responseStatus: 200,
			duration: 182,
			attempt: 1,
			at: new Date(now - 20 * 60_000),
			request: { type: "report.ready", report: { id: "rep_81", name: "Weekly signups" } },
			response: { ok: true },
		},
		{
			id: "dlv_2",
			event: "invoice.payment_failed",
			status: "failed",
			responseStatus: 500,
			duration: 3012,
			attempt: 3,
			at: new Date(now - 2 * day),
			request: { type: "invoice.payment_failed", invoice: { number: "INV-2026-0045" } },
			response: { error: "Internal Server Error" },
		},
		{
			id: "dlv_1",
			event: "report.ready",
			status: "succeeded",
			responseStatus: 200,
			duration: 240,
			attempt: 1,
			at: new Date(now - 7 * day),
			request: { type: "report.ready", report: { id: "rep_80", name: "Weekly signups" } },
			response: { ok: true },
		},
	] as WebhookDelivery[],
	runs: [
		{ id: "run_5", name: "Weekly signups report", status: "running", attempt: 1, startedAt: new Date(now - 90_000) },
		{
			id: "run_4",
			name: "Nightly export",
			status: "failed",
			attempt: 3,
			maxAttempts: 3,
			startedAt: new Date(now - 6 * 3_600_000),
			duration: 41_000,
			error: "The storage bucket refused the upload",
		},
		{
			id: "run_3",
			name: "Nightly export",
			status: "succeeded",
			attempt: 1,
			startedAt: new Date(now - 30 * 3_600_000),
			duration: 38_500,
		},
		{ id: "run_2", name: "Usage rollup", status: "queued", attempt: 1 },
	] as Run[],
};

function codes() {
	return Array.from({ length: 10 }, () =>
		Array.from({ length: 2 }, () =>
			Math.floor(Math.random() * 36 ** 5)
				.toString(36)
				.padStart(5, "0"),
		).join("-"),
	);
}

let signedIn = false;

export const api = {
	auth: {
		session: async () => (signedIn ? copy(user) : null),
		signIn: async ({ email, password }: { email: string; password?: string }) => {
			await wait();
			if (password === "wrong") fail("That email and password don't match an account.");
			return { email, mfa: db.mfa.enabled };
		},
		verify: async (code: string) => {
			await wait();
			if (code === "000000") fail("That code didn't work. Check the app and try again.");
			signedIn = true;
		},
		completeSignIn: async () => {
			signedIn = true;
		},
		signOut: async () => {
			signedIn = false;
		},
		signUp: async ({ email }: { email: string }) => {
			await wait();
			if (email === "taken@example.com") fail("An account already uses this email.");
		},
		sendReset: async (_email: string) => wait(),
		resetPassword: async (_password: string) => wait(),
	},
	invite: {
		get: async () => ({
			workspace: { name: "Northwind Analytics" },
			invitedBy: { name: user.name, email: user.email },
			role: "Member",
			email: "emma@northwind.dev",
		}),
		accept: async () => {
			await wait();
			db.invites = db.invites.filter((invite) => invite.email !== "emma@northwind.dev");
			db.members.push({
				id: `usr_${nextId++}`,
				user: { name: "Emma Laurent", email: "emma@northwind.dev" },
				role: "member",
				status: "active",
				twoStep: false,
				lastActiveAt: new Date(),
			});
		},
		decline: async () => {
			await wait();
			db.invites = db.invites.filter((invite) => invite.email !== "emma@northwind.dev");
		},
	},
	members: {
		list: async () => copy(db.members),
		invites: async () => copy(db.invites),
		invite: async ({ emails, role }: { emails: string[]; role: string }) => {
			await wait();
			db.invites.push(...emails.map((email) => ({ id: `inv_${nextId++}`, email, role })));
		},
		changeRole: async (id: string | number, role: string) => {
			await wait();
			db.members = db.members.map((member) => (member.id === id ? { ...member, role } : member));
		},
		remove: async (id: string | number) => {
			await wait();
			db.members = db.members.filter((member) => member.id !== id);
		},
		resetTwoStep: async (id: string | number) => {
			await wait();
			db.members = db.members.map((member) => (member.id === id ? { ...member, twoStep: false } : member));
		},
		revokeInvite: async (id: string | number) => {
			await wait();
			db.invites = db.invites.filter((invite) => invite.id !== id);
		},
		resendInvite: async (_id: string | number) => wait(),
	},
	billing: {
		subscription: async () => copy(db.subscription),
		paymentMethod: async () => copy(db.paymentMethod),
		invoices: async () => copy(db.invoices),
		usage: async () => copy(db.usage),
		changePlan: async (plan: string, interval: string) => {
			await wait(900);
			db.subscription = { ...db.subscription, plan, interval };
		},
		updatePaymentMethod: async () => {
			await wait();
			db.paymentMethod = { ...db.paymentMethod, brand: "mastercard", last4: "5100", expMonth: 3, expYear: 2030 };
		},
		invoiceFile: async (invoice: Invoice) => {
			await wait();
			return new File([`Northwind Analytics\n${invoice.number}\n`], `${invoice.number}.txt`, { type: "text/plain" });
		},
	},
	security: {
		mfa: async () => ({ enabled: db.mfa.enabled }),
		setup: async () => ({
			secret: "JBSWY3DPEHPK3PXP",
			uri: `otpauth://totp/Northwind:${user.email}?secret=JBSWY3DPEHPK3PXP&issuer=Northwind`,
		}),
		enable: async (code: string) => {
			await wait();
			if (code === "000000") fail("That code didn't work. Check the app and try again.");
			db.mfa = { enabled: true, recoveryCodes: codes() };
		},
		disable: async () => {
			await wait();
			db.mfa = { ...db.mfa, enabled: false };
		},
		recoveryCodes: async () => copy(db.mfa.recoveryCodes),
		regenerate: async () => {
			await wait();
			db.mfa = { ...db.mfa, recoveryCodes: codes() };
		},
		sessions: async () => copy(db.sessions),
		revoke: async (id: string | number) => {
			await wait();
			db.sessions = db.sessions.filter((session) => session.id !== id);
		},
		revokeOthers: async () => {
			await wait();
			db.sessions = db.sessions.filter((session) => session.current);
		},
	},
	developers: {
		apiKeys: async () => copy(db.apiKeys),
		createKey: async ({ name, scopes }: { name: string; scopes: ApiScopesValue }) => {
			await wait();
			const secret = `nw_live_${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 14)}`;
			db.apiKeys.unshift({
				id: `key_${nextId++}`,
				name,
				hint: `nw_live_…${secret.slice(-4)}`,
				scopes,
				createdAt: new Date(),
				lastUsedAt: null,
			});
			return { secret };
		},
		revokeKey: async (id: string | number) => {
			await wait();
			db.apiKeys = db.apiKeys.filter((key) => key.id !== id);
		},
		webhooks: async () => copy(db.webhooks),
		createWebhook: async ({ url, events }: { url: string; events: string[] }) => {
			await wait();
			db.webhooks.push({ id: `wh_${nextId++}`, url, events, enabled: true, lastDeliveryAt: null });
			return { secret: `whsec_${Math.random().toString(36).slice(2, 18)}` };
		},
		toggleWebhook: async (id: string | number, enabled: boolean) => {
			await wait();
			db.webhooks = db.webhooks.map((webhook) => (webhook.id === id ? { ...webhook, enabled } : webhook));
		},
		removeWebhook: async (id: string | number) => {
			await wait();
			db.webhooks = db.webhooks.filter((webhook) => webhook.id !== id);
		},
		deliveries: async () => copy(db.deliveries),
		replay: async (delivery: WebhookDelivery) => {
			await wait();
			db.deliveries.unshift({
				...delivery,
				id: `dlv_${nextId++}`,
				status: "succeeded",
				responseStatus: 200,
				duration: 201,
				attempt: (delivery.attempt ?? 1) + 1,
				at: new Date(),
				response: { ok: true },
			});
		},
	},
	jobs: {
		runs: async () => copy(db.runs),
		retry: async (id: string | number) => {
			await wait();
			db.runs = db.runs.map((run) =>
				run.id === id ? { ...run, status: "queued", attempt: 1, error: null, startedAt: null } : run,
			);
		},
		cancel: async (id: string | number) => {
			await wait();
			db.runs = db.runs.map((run) => (run.id === id ? { ...run, status: "canceled" } : run));
		},
	},
};
