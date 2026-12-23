import type { Run, RunAttempt } from "mantine-blocks";
import type {
	ApiKey,
	ApiScope,
	ApiScopesValue,
	GeneralAccess,
	GroupMapping,
	IdentityGroup,
	InboxNotification,
	Invoice,
	IpAllowlistEntry,
	NotificationChannel,
	NotificationPreferencesValue,
	NotificationType,
	PermissionMatrixPermission,
	PermissionMatrixValue,
	PricingPlan,
	Role,
	RoleDraft,
	SharePerson,
	SsoConfig,
	WebhookDelivery,
	WebhookEndpoint,
	WebhookEventType,
	Workspace,
	WorkspaceDomain,
	WorkspaceInvite,
	WorkspaceMember,
} from "mantine-saas-kit";
import { base } from "./base";

export type SharingSettings = {
	sharers: "members" | "admins";
	publicLinks: boolean;
	defaultAccess: GeneralAccess;
};

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));
const copy = <T>(value: T): T => structuredClone(value);
const fail = (message: string) => {
	throw new Error(message);
};

const day = 86_400_000;
const now = Date.now();
let nextId = 100;

export const workspaces: Workspace[] = [
	{ id: "ws_northwind", name: "Northwind", description: "Owner" },
	{ id: "ws_kestrel", name: "Kestrel Labs", description: "Owner" },
	{ id: "ws_harbor", name: "Harbor Studio", description: "Admin" },
];

const identityGroups: IdentityGroup[] = [
	{ value: "grp_it", label: "IT", description: "4 people" },
	{ value: "grp_finance", label: "Finance", description: "9 people" },
	{ value: "grp_everyone", label: "Everyone", description: "62 people" },
];

export const permissions: PermissionMatrixPermission[] = [
	{ value: "reports.run", label: "Run and schedule reports", group: "Reports" },
	{ value: "reports.export", label: "Export data", group: "Reports" },
	{ value: "members.invite", label: "Invite people", group: "Workspace" },
	{ value: "members.manage", label: "Change roles and remove members", group: "Workspace" },
	{ value: "billing.manage", label: "Change the plan and payment method", group: "Workspace" },
	{ value: "developers.keys", label: "Manage API keys and webhooks", group: "Developers" },
];

export const notificationChannels: NotificationChannel[] = [
	{ value: "email", label: "Email" },
	{ value: "app", label: "In the app" },
];

export const notificationTypes: NotificationType[] = [
	{ value: "report.ready", label: "A report is ready", group: "Reports" },
	{ value: "run.failed", label: "A job failed", group: "Reports" },
	{ value: "digest", label: "Weekly digest", group: "Reports", channels: ["email"] },
	{ value: "member.joined", label: "Someone joins the workspace", group: "Workspace" },
	{ value: "invoice", label: "Invoices and payments", group: "Workspace", channels: ["email"] },
	{
		value: "sign_in",
		label: "A new device signs in",
		group: "Security",
		disabledReason: "Security alerts always reach you",
	},
];

export const cancellationReasons = [
	{ value: "price", label: "It costs too much" },
	{ value: "features", label: "It's missing something we need" },
	{ value: "switching", label: "We're moving to another tool" },
	{ value: "unused", label: "We don't use it enough" },
	{ value: "other", label: "Something else" },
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
		price: { month: 1900, year: 1500 },
		period: "per month, plus €5 a seat",
		description: "For a first dashboard",
		features: [
			"Up to 3 seats",
			"100,000 events a month",
			"30 days of history",
			{ label: "Scheduled reports", included: false },
		],
	},
	{
		id: "pro",
		name: "Pro",
		price: { month: 4900, year: 3900 },
		period: "per month, plus €9 a seat",
		description: "For a team that reports every week",
		features: ["Up to 10 seats", "1M events a month", "A year of history", "Scheduled reports"],
		featured: true,
		badge: "Most popular",
	},
	{
		id: "business",
		name: "Business",
		price: { month: 14900, year: 11900 },
		period: "per month, plus €12 a seat",
		description: "For several teams, with single sign-on",
		features: ["Unlimited seats", "10M events a month", "Unlimited history", "Single sign-on"],
	},
];

export const priceOf = (plan: string, interval: string) => {
	const price = plans.find((candidate) => candidate.id === plan)?.price;
	const perMonth = typeof price === "object" ? (price[interval] ?? 0) : (price ?? 0);

	return interval === "year" ? perMonth * 12 : perMonth;
};

const limits: Record<string, { seats: number | null; events: number } | undefined> = {
	starter: { seats: 3, events: 100_000 },
	pro: { seats: 10, events: 1_000_000 },
	business: { seats: null, events: 10_000_000 },
};

export const limitsOf = (plan: string) => limits[plan] ?? { seats: null, events: 0 };

const seatPrices: Record<string, number | undefined> = { starter: 500, pro: 900, business: 1200 };

export const seatPriceOf = (plan: string, interval: string) => (seatPrices[plan] ?? 0) * (interval === "year" ? 12 : 1);

interface Subscription {
	plan: string;
	interval: string;
	status: string;
	renewsAt: Date;
	seats: number;
	trialEndsAt?: Date;
	failedPayment?: { amount: number; suspendsAt: Date };
}

const user = { id: "usr_1", name: "Ada Moreau", email: "ada@northwind.dev" };

const db = {
	members: [
		{ id: "usr_1", user, role: "owner", status: "active", mfa: true, lastActiveAt: new Date(now) },
		{
			id: "usr_2",
			user: { name: "Bruno Silva", email: "bruno@northwind.dev" },
			role: "admin",
			status: "active",
			mfa: true,
			lastActiveAt: new Date(now - 2 * 3_600_000),
		},
		{
			id: "usr_3",
			user: { name: "Chloé Martin", email: "chloe@northwind.dev" },
			role: "member",
			status: "active",
			mfa: false,
			lastActiveAt: new Date(now - 3 * day),
		},
		{
			id: "usr_4",
			user: { name: "Dev Patel", email: "dev@northwind.dev" },
			role: "viewer",
			status: "suspended",
			mfa: false,
			lastActiveAt: new Date(now - 40 * day),
		},
	] satisfies WorkspaceMember[] as WorkspaceMember[],
	invites: [
		{ id: "inv_1", email: "emma@northwind.dev", role: "member" },
	] satisfies WorkspaceInvite[] as WorkspaceInvite[],
	workspace: "ws_northwind",
	subscriptions: {
		ws_northwind: { plan: "pro", interval: "month", status: "active", renewsAt: new Date(now + 12 * day), seats: 6 },
		ws_kestrel: {
			plan: "pro",
			interval: "month",
			status: "trialing",
			renewsAt: new Date(now + 2 * day),
			trialEndsAt: new Date(now + 2 * day),
			seats: 5,
		},
		ws_harbor: {
			plan: "business",
			interval: "year",
			status: "past_due",
			renewsAt: new Date(now + 340 * day),
			seats: 20,
			failedPayment: { amount: priceOf("business", "year"), suspendsAt: new Date(now + 5 * day) },
		},
	} as Record<string, Subscription>,
	roles: [
		{ value: "owner", label: "Owner", disabledReason: "A workspace has one owner, who can hand it over" },
		{ value: "admin", label: "Admin" },
		{ value: "member", label: "Member" },
		{ value: "viewer", label: "Viewer" },
	] satisfies Role[] as Role[],
	grants: {
		owner: permissions.map((permission) => permission.value),
		admin: ["reports.run", "reports.export", "members.invite", "members.manage", "developers.keys"],
		member: ["reports.run", "reports.export"],
		viewer: [],
	} as PermissionMatrixValue,
	notifications: {
		"report.ready": ["app"],
		"run.failed": ["email", "app"],
		digest: ["email"],
		"member.joined": ["app"],
		invoice: ["email"],
		sign_in: ["email", "app"],
	} as NotificationPreferencesValue,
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
			amount: index === 0 ? 4900 + 6 * 900 : 1900 + 3 * 500,
			currency: "EUR",
			status: "paid",
		}),
	),
	events: 812_400,
	mfa: { enabled: true, recoveryCodes: codes() },
	avatar: null as string | null,
	domains: [
		{ domain: "northwind.dev", status: "verified", verifiedAt: new Date(now - 300 * day) },
		{
			domain: "northwind.io",
			status: "pending",
			record: { type: "TXT", name: "_northwind-challenge.northwind.io", value: "nw-verify=8f2c1d" },
		},
	] satisfies WorkspaceDomain[] as WorkspaceDomain[],
	sso: undefined as SsoConfig | undefined,
	groupMappings: [{ group: "grp_it", role: "admin" }] as GroupMapping[],
	sharing: { sharers: "members", publicLinks: true, defaultAccess: "workspace" } as SharingSettings,
	dismissedChecklist: false,
	allowlist: {
		entries: [
			{ value: "203.0.113.0/24", label: "Paris office" },
			{ value: "2001:db8:42::/48", label: "Lisbon office" },
		] as IpAllowlistEntry[],
		enforced: false,
	},
	report: {
		people: [{ id: "usr_1", user, level: "owner" }] as SharePerson[],
		generalAccess: "workspace" as GeneralAccess,
	},
	passkeys: [
		{ id: "pk_1", name: "MacBook Touch ID", createdAt: new Date(now - 120 * day), lastUsedAt: new Date(now - 2 * day) },
		{ id: "pk_2", name: "YubiKey 5C", createdAt: new Date(now - 300 * day), lastUsedAt: new Date(now - 41 * day) },
	] as { id: string; name: string; createdAt: Date; lastUsedAt?: Date }[],
	linkedAccounts: [{ provider: "google", name: "ada.moreau@gmail.com", connectedAt: new Date(now - 200 * day) }] as {
		provider: string;
		name: string;
		connectedAt: Date;
	}[],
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
			lastActiveAt: new Date(now - 20 * 3_600_000),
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
			createdAt: new Date(now - 35 * day),
			lastUsedAt: null,
		},
	] satisfies ApiKey[] as ApiKey[],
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
			lastDeliveryAt: new Date(now - 18 * day + 20 * 60_000),
			lastStatus: "failed",
		},
	] satisfies WebhookEndpoint[] as WebhookEndpoint[],
	deliveries: [
		{
			id: "dlv_3",
			endpoint: "Slack alerts",
			event: "report.ready",
			status: "succeeded",
			responseStatus: 200,
			duration: 182,
			attempt: 1,
			sentAt: new Date(now - 20 * 60_000),
			request: { type: "report.ready", report: { id: "rep_81", name: "Weekly signups" } },
			response: { ok: true },
		},
		{
			id: "dlv_1",
			endpoint: "Slack alerts",
			event: "report.ready",
			status: "succeeded",
			responseStatus: 200,
			duration: 240,
			attempt: 1,
			sentAt: new Date(now - 7 * day),
			request: { type: "report.ready", report: { id: "rep_80", name: "Weekly signups" } },
			response: { ok: true },
		},
		{
			id: "dlv_2",
			endpoint: "erp.northwind.dev",
			event: "invoice.paid",
			status: "failed",
			responseStatus: 500,
			duration: 3012,
			attempt: 3,
			sentAt: new Date(now - 18 * day + 20 * 60_000),
			request: { type: "invoice.paid", invoice: { number: "INV-2026-0048" } },
			response: { error: "Internal Server Error" },
		},
	] satisfies WebhookDelivery[] as WebhookDelivery[],
	inbox: [
		{
			id: "ntf_14",
			actor: { name: "Bruno Silva" },
			title: "Bruno Silva shared the Overview with you",
			body: "Can you check the numbers before Monday's review?",
			createdAt: new Date(now - 12 * 60_000),
			href: base,
		},
		{
			id: "ntf_12",
			actor: { name: "Nightly export", type: "system" },
			tone: "danger",
			title: "The nightly export failed",
			body: "The storage bucket refused the upload, three times",
			createdAt: new Date(now - 6 * 3_600_000),
			href: `${base}/jobs`,
		},
		{
			id: "ntf_11",
			actor: { name: "Northwind Analytics", type: "system" },
			tone: "warning",
			title: "A new device signed in to your account",
			body: "Edge on Windows, in Brussels, Belgium",
			createdAt: new Date(now - 20 * 3_600_000),
			href: `${base}/settings/security`,
		},
		{
			id: "ntf_10",
			actor: { name: "Bruno Silva" },
			title: "Bruno Silva invited emma@northwind.dev",
			body: "As a member. The invite is still open.",
			createdAt: new Date(now - day - 3 * 3_600_000),
			read: true,
			href: `${base}/settings/members`,
		},
		{
			id: "ntf_8",
			actor: { name: "Bruno Silva" },
			title: "Bruno Silva made Dev Patel a viewer",
			createdAt: new Date(now - 3 * day),
			read: true,
			href: `${base}/settings/members`,
		},
		{
			id: "ntf_6",
			actor: { name: "Finance export", type: "api_key" },
			tone: "warning",
			title: "The Finance export key wasn't used for 30 days",
			body: "Revoke it if nothing needs it any more.",
			createdAt: new Date(now - 5 * day),
			read: true,
			href: `${base}/settings/api-keys`,
		},
		{
			id: "ntf_7",
			actor: { name: "Weekly signups report", type: "system" },
			tone: "success",
			title: "Weekly signups is ready",
			body: "1,284 signups, up 9% on the week before",
			createdAt: new Date(now - 7 * day + 64_000),
			read: true,
			href: `${base}/jobs`,
		},
		{
			id: "ntf_4",
			actor: { name: "Bruno Silva" },
			title: "Bruno Silva suspended Dev Patel",
			createdAt: new Date(now - 12 * day),
			read: true,
			href: `${base}/settings/members`,
		},
		{
			id: "ntf_9",
			actor: { name: "Webhooks", type: "system" },
			tone: "danger",
			title: "erp.northwind.dev stopped answering",
			body: "Three tries of invoice.paid came back with a 500",
			createdAt: new Date(now - 18 * day + 30 * 60_000),
			read: true,
			href: `${base}/settings/webhooks`,
		},
		{
			id: "ntf_3",
			actor: { name: "Northwind Analytics", type: "system" },
			tone: "success",
			title: "Invoice INV-2026-0048 was paid",
			createdAt: new Date(now - 18 * day),
			read: true,
			href: `${base}/settings/billing`,
		},
		{
			id: "ntf_2",
			actor: { name: "Northwind Analytics", type: "system" },
			tone: "info",
			title: "The workspace moved to the Pro plan",
			createdAt: new Date(now - 25 * day),
			read: true,
			href: `${base}/settings/billing`,
		},
		{
			id: "ntf_1",
			actor: { name: "Bruno Silva" },
			title: "Bruno Silva joined Northwind",
			createdAt: new Date(now - 40 * day),
			read: true,
			href: `${base}/settings/members`,
		},
	] satisfies InboxNotification[] as InboxNotification[],
	runs: [
		{
			id: "run_5",
			name: "Weekly signups report",
			status: "running",
			attempt: 1,
			startedAt: new Date(now - 90_000),
			progress: 40,
		},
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
		{
			id: "run_1",
			name: "Weekly signups report",
			status: "succeeded",
			attempt: 1,
			startedAt: new Date(now - 7 * day),
			duration: 64_000,
		},
	] satisfies Run[] as Run[],
	attempts: {
		run_5: [{ number: 1, status: "running", startedAt: new Date(now - 90_000) }],
		run_4: [
			{
				number: 1,
				status: "failed",
				startedAt: new Date(now - 6 * 3_600_000 - 600_000),
				duration: 12_400,
				error: "Timed out after 12s waiting for the storage bucket",
			},
			{
				number: 2,
				status: "failed",
				startedAt: new Date(now - 6 * 3_600_000 - 300_000),
				duration: 9_800,
				error: "The storage bucket refused the upload: 403 Forbidden",
			},
			{
				number: 3,
				status: "failed",
				startedAt: new Date(now - 6 * 3_600_000),
				duration: 41_000,
				error: "The storage bucket refused the upload: 403 Forbidden",
			},
		],
		run_3: [{ number: 1, status: "succeeded", startedAt: new Date(now - 30 * 3_600_000), duration: 38_500 }],
		run_1: [{ number: 1, status: "succeeded", startedAt: new Date(now - 7 * day), duration: 64_000 }],
	} as Record<string, RunAttempt[]>,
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
const accountKey = "northwind:account";

const enterSession = () => {
	signedIn = true;
	sessionStorage.setItem(accountKey, user.email);
};

const patchMember = async (id: string | number, patch: Partial<WorkspaceMember>) => {
	await wait();
	db.members = db.members.map((member) => (member.id === id ? { ...member, ...patch } : member));
};

const currentSubscription = () => {
	const subscription = db.subscriptions[db.workspace];

	if (!subscription) {
		throw new Error(`No subscription for ${db.workspace}`);
	}

	return subscription;
};

export const api = {
	auth: {
		session: async () => (signedIn ? copy(user) : null),
		signIn: async ({ email, password }: { email: string; password?: string }) => {
			await wait();

			if (password === "wrong") {
				fail("That email and password don't match an account.");
			}

			return { email, mfa: db.mfa.enabled };
		},
		verify: async (code: string) => {
			await wait();

			if (code === "000000") {
				fail("That code didn't work. Check the app and try again.");
			}

			enterSession();
		},
		signInWith: async (provider: string) => {
			await wait(700);

			if (provider === "github") {
				fail("GitHub didn't let you in. Try again, or use your email.");
			}

			enterSession();
		},
		completeSignIn: async () => {
			enterSession();
		},
		signOut: async () => {
			signedIn = false;
			sessionStorage.removeItem(accountKey);
		},
		lastAccount: async () => sessionStorage.getItem(accountKey),
		reauth: async ({ password, code }: { password?: string; code?: string }) => {
			await wait();

			if (password === "wrong") {
				fail("That password isn't right.");
			}

			if (code === "000000") {
				fail("That code didn't work. Check the app and try again.");
			}
		},
		signUp: async ({ email }: { email: string }) => {
			await wait();

			if (email === "taken@example.com") {
				fail("An account already uses this email.");
			}
		},
		sendLink: async (_email: string) => wait(),
		sendReset: async (_email: string) => wait(),
		resetPassword: async (_password: string) => wait(),
	},
	invite: {
		get: async () => ({
			workspace: { name: "Northwind" },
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
				mfa: false,
				lastActiveAt: new Date(),
			});
		},
		decline: async () => {
			await wait();
			db.invites = db.invites.filter((invite) => invite.email !== "emma@northwind.dev");
		},
	},
	access: {
		groups: async () => copy(identityGroups),
		groupMappings: async () => copy(db.groupMappings),
		saveGroupMappings: async (mappings: GroupMapping[]) => {
			await wait();
			db.groupMappings = copy(mappings);
		},
		sharing: async () => copy(db.sharing),
		saveSharing: async (sharing: SharingSettings) => {
			await wait();
			db.sharing = copy(sharing);
		},
		domains: async () => copy(db.domains),
		addDomain: async (domain: string) => {
			await wait();

			if (db.domains.some((entry) => entry.domain === domain)) {
				fail(`${domain} is already on the list.`);
			}

			db.domains.push({
				domain,
				status: "pending",
				record: { type: "TXT", name: `_northwind-challenge.${domain}`, value: `nw-verify=${nextId++}a7e3` },
			});
		},
		verifyDomain: async (domain: string) => {
			await wait(900);

			if (domain === "northwind.io") {
				fail("We couldn't find the record yet. It can take a few hours to show up.");
			}

			db.domains = db.domains.map((entry) =>
				entry.domain === domain ? { domain, status: "verified", verifiedAt: new Date() } : entry,
			);
		},
		removeDomain: async (domain: string) => {
			await wait();
			db.domains = db.domains.filter((entry) => entry.domain !== domain);
		},
		sso: async () => copy(db.sso) ?? null,
		saveSso: async (config: SsoConfig) => {
			await wait();

			if (config.protocol === "oidc" && !config.clientSecret && db.sso?.protocol !== "oidc") {
				fail("Enter the client secret from your identity provider.");
			}

			db.sso = config;
		},
		testSso: async () => {
			await wait(1200);

			if (db.sso?.protocol === "saml" && db.sso.metadataUrl?.includes("example")) {
				fail("Your identity provider didn't answer.");
			}
		},
	},
	network: {
		allowlist: async () => ({ ...copy(db.allowlist), currentIp: "198.51.100.7" }),
		add: async (entry: IpAllowlistEntry) => {
			await wait();

			if (db.allowlist.entries.some((other) => other.value === entry.value)) {
				fail("That address is already on the list.");
			}

			db.allowlist.entries.push(copy(entry));
		},
		remove: async (value: string) => {
			await wait();
			db.allowlist.entries = db.allowlist.entries.filter((entry) => entry.value !== value);
		},
		setEnforced: async (enforced: boolean) => {
			await wait();
			db.allowlist.enforced = enforced;
		},
	},
	reports: {
		access: async () => copy(db.report),
		share: async (people: { id: string | number; user: SharePerson["user"] }[], level: string) => {
			await wait();
			db.report.people.push(...people.map((person) => ({ ...copy(person), level })));
		},
		setLevel: async (id: string | number, level: string | null) => {
			await wait();
			db.report.people =
				level === null
					? db.report.people.filter((person) => person.id !== id)
					: db.report.people.map((person) => (person.id === id ? { ...person, level } : person));
		},
		setGeneralAccess: async (value: GeneralAccess) => {
			await wait();

			if (value === "link") {
				fail("Public links are off for this workspace.");
			}

			db.report.generalAccess = value;
		},
	},
	workspaces: {
		list: async () => copy(workspaces),
		current: async () => db.workspace,
		create: async (name: string) => {
			await wait();

			if (workspaces.some((workspace) => workspace.name === name)) {
				fail("Another workspace has this name. Pick another one.");
			}

			const id = `ws_${nextId++}`;

			workspaces.push({ id, name, description: "Owner" });
			db.subscriptions[id] = {
				plan: "pro",
				interval: "month",
				status: "trialing",
				renewsAt: new Date(now + 14 * day),
				trialEndsAt: new Date(now + 14 * day),
				seats: 1,
			};
			db.workspace = id;
		},
		rename: async (name: string) => {
			await wait();
			const workspace = workspaces.find((candidate) => candidate.id === db.workspace);

			if (workspace) {
				workspace.name = name;
			}
		},
		checklistDismissed: async () => db.dismissedChecklist,
		dismissChecklist: async () => {
			db.dismissedChecklist = true;
		},
		switch: async (id: string) => {
			await wait(700);
			db.workspace = id;
		},
	},
	roles: {
		list: async () => copy(db.roles),
		grants: async () => copy(db.grants),
		setGrants: async (grants: PermissionMatrixValue) => {
			await wait();
			db.grants = copy(grants);
		},
		create: async ({ name, permissions }: RoleDraft) => {
			await wait();
			const value = `role_${nextId++}`;

			db.roles.push({ value, label: name });
			db.grants = { ...db.grants, [value]: permissions };
		},
	},
	members: {
		list: async () => copy(db.members),
		invites: async () => copy(db.invites),
		invite: async ({ emails, role }: { emails: string[]; role: string }) => {
			await wait();
			db.invites.push(...emails.map((email) => ({ id: `inv_${nextId++}`, email, role })));
		},
		changeRole: (id: string | number, role: string) => patchMember(id, { role }),
		remove: async (id: string | number) => {
			await wait();
			db.members = db.members.filter((member) => member.id !== id);
		},
		suspend: (id: string | number) => patchMember(id, { status: "suspended" }),
		reactivate: (id: string | number) => patchMember(id, { status: "active" }),
		resetMfa: (id: string | number) => patchMember(id, { mfa: false }),
		revokeInvite: async (id: string | number) => {
			await wait();
			db.invites = db.invites.filter((invite) => invite.id !== id);
		},
		resendInvite: async (_id: string | number) => wait(),
	},
	billing: {
		subscription: async () => copy(currentSubscription()),
		paymentMethod: async () => copy(db.paymentMethod),
		invoices: async () => copy(db.invoices),
		usage: async () => ({ seats: db.members.length + db.invites.length, events: db.events }),
		changePlan: async (plan: string, interval: string) => {
			await wait(900);
			const { trialEndsAt: _, ...current } = currentSubscription();

			db.subscriptions[db.workspace] = { ...current, plan, interval, status: "active" };
		},
		setSeats: async (seats: number) => {
			await wait();

			if (seats > 20) {
				fail("Above 20 seats, talk to us for a quote.");
			}

			db.subscriptions[db.workspace] = { ...currentSubscription(), seats };
		},
		cancel: async (_details: { reason: string; comment: string }) => {
			await wait(900);
			db.subscriptions[db.workspace] = { ...currentSubscription(), status: "canceled" };
		},
		updatePaymentMethod: async () => {
			await wait();
			db.paymentMethod = { ...db.paymentMethod, brand: "mastercard", last4: "5100", expMonth: 3, expYear: 2030 };
			const { failedPayment: _, ...current } = currentSubscription();

			db.subscriptions[db.workspace] = {
				...current,
				status: current.status === "past_due" ? "active" : current.status,
			};
		},
		invoiceFile: async (invoice: Invoice) => {
			await wait();

			return new File([`Northwind Analytics\n${invoice.number}\n`], `${invoice.number}.txt`, { type: "text/plain" });
		},
	},
	account: {
		profile: async () => ({ name: user.name, email: user.email, avatar: db.avatar }),
		updateProfile: async ({ name, email }: { name: string; email: string }) => {
			await wait();

			if (!email.endsWith("@northwind.dev")) {
				fail("Use your @northwind.dev address.");
			}

			Object.assign(user, { name, email });
		},
		setAvatar: async (file: File | null) => {
			await wait();
			db.avatar = file ? URL.createObjectURL(file) : null;
		},
		notifications: async () => copy(db.notifications),
		setNotifications: async (preferences: NotificationPreferencesValue) => {
			await wait();
			db.notifications = copy(preferences);
		},
		savePreferences: () => wait(),
		requestExport: () => wait(),
		delete: () => wait(),
	},
	security: {
		mfa: async () => ({ enabled: db.mfa.enabled }),
		setup: async () => ({
			secret: "JBSWY3DPEHPK3PXP",
			uri: `otpauth://totp/Northwind:${user.email}?secret=JBSWY3DPEHPK3PXP&issuer=Northwind`,
		}),
		enable: async (code: string) => {
			await wait();

			if (code === "000000") {
				fail("That code didn't work. Check the app and try again.");
			}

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
		passkeys: async () => copy(db.passkeys),
		addPasskey: async () => {
			await wait(900);
			db.passkeys.push({ id: `pk_${nextId++}`, name: "Passkey", createdAt: new Date() });
		},
		renamePasskey: async (id: string, name: string) => {
			await wait();

			if (name.trim() === "") {
				fail("Give the passkey a name.");
			}

			db.passkeys = db.passkeys.map((passkey) => (passkey.id === id ? { ...passkey, name: name.trim() } : passkey));
		},
		removePasskey: async (id: string) => {
			await wait();
			db.passkeys = db.passkeys.filter((passkey) => passkey.id !== id);
		},
		linkedAccounts: async () => copy(db.linkedAccounts),
		link: async (provider: string) => {
			await wait(800);
			db.linkedAccounts.push({ provider, name: `${user.email.split("@")[0]} on ${provider}`, connectedAt: new Date() });
		},
		unlink: async (provider: string) => {
			await wait();
			db.linkedAccounts = db.linkedAccounts.filter((account) => account.provider !== provider);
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
				sentAt: new Date(),
				response: { ok: true },
			});
		},
	},
	inbox: {
		list: async (page: number) => {
			await wait(300);

			return {
				notifications: copy(db.inbox.slice(page * 8, (page + 1) * 8)),
				next: (page + 1) * 8 < db.inbox.length ? page + 1 : null,
			};
		},
		unreadCount: async () => db.inbox.filter((notification) => !notification.read).length,
		setRead: async (id: string | number, read: boolean) => {
			await wait();
			db.inbox = db.inbox.map((notification) => (notification.id === id ? { ...notification, read } : notification));
		},
		archive: async (id: string | number) => {
			await wait();

			if (id === "ntf_12") {
				fail("A failed job stays in the inbox until it's retried.");
			}

			db.inbox = db.inbox.filter((notification) => notification.id !== id);
		},
		unarchive: async (notification: InboxNotification) => {
			await wait();
			db.inbox = [...db.inbox, notification].toSorted(
				(first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
			);
		},
		readAll: async () => {
			await wait();
			db.inbox = db.inbox.map((notification) => ({ ...notification, read: true }));
		},
	},
	analytics: {
		headlines: async () => {
			await wait(300);

			return {
				signups: { value: 5312, previous: 4874 },
				activeUsers: { value: 2846, previous: 2935 },
				sessions: { value: 41_230, previous: 36_980 },
			};
		},
	},
	jobs: {
		runs: async () => copy(db.runs),
		attempts: async (id: string | number) => copy(db.attempts[id] ?? []),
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
