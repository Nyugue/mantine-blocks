import type { Statuses } from "mantine-blocks";

/** The colours of the kit's statuses, which its blocks use unless `BlocksProvider`'s `statuses` give others */
export const saasStatuses = {
	member: { active: "success", invited: "info", suspended: "neutral" },
	invoice: { paid: "success", due: "warning", overdue: "danger" },
	subscription: { trialing: "info", active: "success", past_due: "warning", unpaid: "danger", canceled: "neutral" },
	delivery: { succeeded: "success", failed: "danger", pending: "info" },
	domain: { pending: "warning", verified: "success", failed: "danger" },
} satisfies Statuses;
