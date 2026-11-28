import { createRandom } from "../shared/random";

export const statuses = [
	{ value: "backlog", label: "Backlog", color: "gray" },
	{ value: "todo", label: "Todo", color: "blue" },
	{ value: "in_progress", label: "In progress", color: "yellow" },
	{ value: "in_review", label: "In review", color: "violet" },
	{ value: "done", label: "Done", color: "green" },
	{ value: "canceled", label: "Canceled", color: "gray" },
] as const;

export type IssueStatus = (typeof statuses)[number]["value"];

export const priorities = [
	{ value: 1, label: "Urgent" },
	{ value: 2, label: "High" },
	{ value: 3, label: "Medium" },
	{ value: 4, label: "Low" },
	{ value: 0, label: "No priority" },
] as const;

export const labels = ["bug", "feature", "design", "performance", "docs", "infra"] as const;

export type User = {
	id: string;
	name: string;
	email: string;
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

const day = 24 * 60 * 60 * 1000;

/** Always the same issues, dated relative to `now` so they look recent */
export function seedTracker(now = Date.now()) {
	const random = createRandom(42);

	const users: User[] = people.map(([first, last], index) => ({
		id: `usr_${index + 1}`,
		name: `${first} ${last}`,
		email: `${first.toLowerCase()}@example.com`,
	}));

	const issues: Issue[] = Array.from({ length: 140 }, (_, index) => {
		const createdAt = now - random.int(1, 120) * day - random.int(0, day);
		const updatedAt = createdAt + random.next() * (now - createdAt);

		return {
			id: index + 1,
			title: `${random.pick(verbs)} ${random.pick(subjects)}`,
			status: random.weighted<IssueStatus>([
				["backlog", 17],
				["todo", 20],
				["in_progress", 15],
				["in_review", 8],
				["done", 35],
				["canceled", 5],
			]),
			priority: random.weighted([
				[0, 15],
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

	return { users, issues };
}
