import type { FilterCondition } from "mantine-blocks/core";
import type { SavedView } from "mantine-blocks/datatable";
import { createRandom } from "../shared/random";

export const statuses = {
	backlog: "Backlog",
	todo: "Todo",
	in_progress: "In progress",
	in_review: "In review",
	done: "Done",
	canceled: "Canceled",
};

export type IssueStatus = keyof typeof statuses;

export const priorities = [
	{ value: 1, label: "Urgent" },
	{ value: 2, label: "High" },
	{ value: 3, label: "Medium" },
	{ value: 4, label: "Low" },
	{ value: 5, label: "No priority" },
] as const;

export const labels = ["bug", "feature", "design", "performance", "docs", "infra"] as const;

export type User = {
	id: string;
	name: string;
	email: string;
	role: "owner" | "admin" | "member";
	twoStep: boolean;
	lastActiveAt: string;
	/** Former members keep their name in the issues' history */
	removedAt?: string;
};

export type Permission = { id: string; group: string; label: string };

export const permissions: Permission[] = [
	{ id: "issues.delete", group: "Issues", label: "Delete issues" },
	{ id: "members.invite", group: "Members", label: "Invite people" },
	{ id: "members.manage", group: "Members", label: "Change roles and remove people" },
	{ id: "roles.edit", group: "Members", label: "Edit what each role can do" },
	{ id: "apiKeys.manage", group: "Developers", label: "Create and revoke API keys" },
];

export type Role = {
	id: User["role"];
	name: string;
	/** Ids of `permissions` */
	permissions: string[];
	/** Why the role and who has it can't change */
	locked?: string;
};

export type ApiScope = { id: string; label: string; readOnly?: boolean };

export type ApiKey = {
	id: number;
	name: string;
	hint: string;
	scopes: Record<string, "none" | "read" | "write">;
	createdAt: string;
	lastUsedAt: string | null;
};

export type Subscription = {
	id: string;
	plan: string;
	seats: number;
	/** Per seat and month, in cents */
	seatPrice: number;
	currency: string;
	renewsAt: string;
	apiCalls: number;
	apiCallLimit: number;
};

export type Invoice = {
	id: number;
	number: string;
	issuedAt: string;
	amount: number;
	currency: string;
	status: "paid" | "due";
};

export type Invite = {
	id: number;
	email: string;
	role: User["role"];
	invitedAt: string;
};

export type IssueEvent = {
	id: number;
	issueId: number;
	at: string;
	actorId: string;
	kind: "created" | "changed";
	changes?: { field: string; before: unknown; after: unknown }[];
};

export type Comment = {
	id: number;
	issueId: number;
	authorId: string;
	body: string;
	createdAt: string;
	editedAt?: string;
};

export type Issue = {
	id: number;
	title: string;
	status: IssueStatus;
	priority: number;
	assigneeId: string | null;
	labels: string[];
	estimate: number | null;
	createdAt: string;
	updatedAt: string;
};

const people = [
	["Ada", "Moreau"],
	["Bilal", "Haddad"],
	["Chen", "Wei"],
	["Dana", "Okafor"],
	["Emil", "Lindqvist"],
	["Farah", "Siddiqui"],
	["Gabriel", "Rossi"],
	["Hana", "Kobayashi"],
] as const;

const verbs = ["Fix", "Improve", "Refactor", "Document", "Add tests for", "Redesign", "Clean up", "Audit"];

const subjects = [
	"the invoice export",
	"webhook retries",
	"the onboarding checklist",
	"search on the members page",
	"keyboard shortcuts in the editor",
	"API key rotation",
	"the SSO setup flow",
	"audit log filters",
	"billing emails",
	"the settings layout",
	"dark mode contrast",
	"file uploads",
	"notification preferences",
	"the mobile sidebar",
	"date range presets",
	"rate limiting",
	"CSV import mapping",
	"session timeouts",
	"the status page",
	"comment mentions",
];

const remarks = [
	"I can reproduce it on the latest build.",
	"Is this still needed after the last release?",
	"I started on this, a draft should be up tomorrow.",
	"Let's split this into two smaller pieces.",
	"Customers asked about this twice this week.",
	"Blocked until the API change ships.",
];

const replies = [
	"thoughts on this?",
	"can you review the approach before I go further?",
	"this overlaps with your change, worth a look.",
	"happy to pair on it if that helps.",
];

const day = 24 * 60 * 60 * 1000;

export function seedTracker(now = Date.now()) {
	const random = createRandom(42);

	const users: User[] = people.map(([first, last], index) => ({
		id: `usr_${index + 1}`,
		name: `${first} ${last}`,
		email: `${first.toLowerCase()}@example.com`,
		role: index === 0 ? "owner" : index < 3 ? "admin" : "member",
		twoStep: index % 3 !== 2,
		lastActiveAt: new Date(now - (index * 9 + 1) * 60 * 60 * 1000).toISOString(),
	}));

	const invites: Invite[] = [
		{ id: 1, email: "ines@example.com", role: "member", invitedAt: new Date(now - 2 * day).toISOString() },
		{ id: 2, email: "jonas@example.com", role: "admin", invitedAt: new Date(now - 6 * day).toISOString() },
	];

	const titles = verbs.flatMap((verb) => subjects.map((subject) => `${verb} ${subject}`));

	const issues: Issue[] = random.sample(titles, 140).map((title, index) => {
		const createdAt = now - random.int(1, 120) * day - random.int(0, day);
		const updatedAt = createdAt + random.next() * (now - createdAt);

		return {
			id: index + 1,
			title,
			status: random.weighted<IssueStatus>([
				["backlog", 17],
				["todo", 20],
				["in_progress", 15],
				["in_review", 8],
				["done", 35],
				["canceled", 5],
			]),
			priority: random.weighted([
				[5, 15],
				[1, 8],
				[2, 22],
				[3, 35],
				[4, 20],
			]),
			assigneeId: random.chance(0.85) ? random.pick(users).id : null,
			labels: random.sample(
				labels,
				random.weighted([
					[0, 2],
					[1, 5],
					[2, 2],
				]),
			),
			estimate: random.chance(0.7) ? random.pick([1, 2, 3, 5, 8]) : null,
			createdAt: new Date(createdAt).toISOString(),
			updatedAt: new Date(updatedAt).toISOString(),
		};
	});

	const events: IssueEvent[] = issues.flatMap((issue) => {
		const created: IssueEvent = {
			id: 0,
			issueId: issue.id,
			at: issue.createdAt,
			actorId: random.pick(users).id,
			kind: "created",
		};

		if (issue.status === "backlog") return [created];

		const before: IssueStatus = issue.status === "todo" ? "backlog" : "todo";
		const moved: IssueEvent = {
			id: 0,
			issueId: issue.id,
			at: issue.updatedAt,
			actorId: issue.assigneeId ?? random.pick(users).id,
			kind: "changed",
			changes: [{ field: "status", before, after: issue.status }],
		};

		return [created, moved];
	});

	for (const [index, event] of events.entries()) event.id = index + 1;

	const comments: Comment[] = issues.flatMap((issue) => {
		if (!random.chance(0.5)) return [];

		const created = Date.parse(issue.createdAt);
		const at = (share: number) => new Date(created + share * (now - created)).toISOString();
		const author = random.pick(users);
		const replier = random.pick(users.filter((user) => user !== author));
		const first = { id: 0, issueId: issue.id, authorId: author.id, body: random.pick(remarks), createdAt: at(0.3) };

		if (!random.chance(0.6)) return [first];

		const reply = random.pick(replies);

		return [
			first,
			{
				id: 0,
				issueId: issue.id,
				authorId: replier.id,
				body: `@[${author.name}](${author.id}) ${reply}`,
				createdAt: at(0.6),
			},
		];
	});

	for (const [index, comment] of comments.entries()) comment.id = index + 1;

	const columns = ["id", "title", "status", "priority", "assigneeId", "labels", "updatedAt"];
	const open: FilterCondition = { field: "status", operator: "isNoneOf", value: ["done", "canceled"] };

	const views: SavedView[] = [
		{
			id: 1,
			name: "My issues",
			state: {
				search: "",
				where: {
					and: [{ field: "assigneeId", operator: "isAnyOf", value: users.slice(0, 1).map(({ id }) => id) }, open],
				},
				sort: { field: "priority", direction: "asc" },
				pageSize: 25,
				columns: { order: columns, hidden: ["assigneeId"] },
			},
		},
		{
			id: 2,
			name: "Urgent",
			state: {
				search: "",
				where: { and: [{ field: "priority", operator: "isAnyOf", value: ["1"] }, open] },
				sort: { field: "updatedAt", direction: "desc" },
				pageSize: 25,
				columns: { order: columns, hidden: ["labels"] },
			},
		},
	];

	const everything = permissions.map(({ id }) => id);

	const roles: Role[] = [
		{ id: "owner", name: "Owner", permissions: everything, locked: "The owner role can't be changed" },
		{ id: "admin", name: "Admin", permissions: everything },
		{ id: "member", name: "Member", permissions: ["members.invite"] },
	];

	const apiScopes: ApiScope[] = [
		{ id: "issues", label: "Issues" },
		{ id: "comments", label: "Comments" },
		{ id: "members", label: "Members", readOnly: true },
	];

	const apiKeys: ApiKey[] = [
		{
			id: 1,
			name: "Deploy bot",
			hint: "trk_live_…7c2e",
			scopes: { issues: "write", comments: "write" },
			createdAt: new Date(now - 40 * day).toISOString(),
			lastUsedAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
		},
		{
			id: 2,
			name: "Weekly report",
			hint: "trk_live_…41ad",
			scopes: { issues: "read", members: "read" },
			createdAt: new Date(now - 12 * day).toISOString(),
			lastUsedAt: null,
		},
	];

	const subscriptions: Subscription[] = [
		{
			id: "current",
			plan: "Team",
			seats: 12,
			seatPrice: 1000,
			currency: "EUR",
			renewsAt: new Date(now + 9 * day).toISOString(),
			apiCalls: 8420,
			apiCallLimit: 10000,
		},
	];

	const invoices: Invoice[] = Array.from({ length: 6 }, (_, index) => ({
		id: 6 - index,
		number: `TRK-2026-${String(48 - index).padStart(4, "0")}`,
		issuedAt: new Date(now - (21 + index * 30) * day).toISOString(),
		amount: (index < 3 ? 12 : 10) * 1000,
		currency: "EUR",
		status: index === 0 ? "due" : "paid",
	}));

	return {
		users,
		invites,
		roles,
		permissions,
		apiScopes,
		apiKeys,
		subscriptions,
		invoices,
		issues,
		views,
		events,
		comments,
	};
}
