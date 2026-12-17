import type { MantineColor } from "@mantine/core";

/** The colour of a run's status, unless `BlocksProvider`'s `statuses` give one */
export const runColors: Partial<Record<string, MantineColor>> = {
	queued: "neutral",
	running: "info",
	succeeded: "success",
	failed: "danger",
	canceled: "neutral",
};
