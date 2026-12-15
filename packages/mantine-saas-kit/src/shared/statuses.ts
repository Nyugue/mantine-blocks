import type { Statuses } from "mantine-blocks";

/** The tones of the kit's statuses, for `BlocksProvider`'s `statuses` */
export const saasStatuses = {
	member: { active: "success", invited: "info", suspended: "neutral" },
	invoice: { paid: "success", due: "warning", overdue: "danger" },
	subscription: { trialing: "info", active: "success", past_due: "warning", unpaid: "danger", canceled: "neutral" },
	delivery: { succeeded: "success", failed: "danger", pending: "info" },
	run: { queued: "neutral", running: "info", succeeded: "success", failed: "danger", canceled: "neutral" },
	domain: { pending: "warning", verified: "success", failed: "danger" },
} satisfies Statuses;
