import type { MantineDemo } from "@mantinex/demo";
import { type Run, RunsTable } from "../RunsTable";

const code = `
import { type Run, RunsTable } from "mantine-saas-kit";

const runs: Run[] = [
	{ id: "run_4", name: "Send reminders", status: "running", attempt: 1, maxAttempts: 3, startedAt: "2026-12-07T09:14:00Z" },
	{
		id: "run_3",
		name: "Export invoices",
		status: "failed",
		attempt: 3,
		maxAttempts: 3,
		startedAt: "2026-12-07T09:02:00Z",
		duration: 92_400,
		error: "The storage bucket refused the upload: 403",
	},
	{ id: "run_2", name: "Rebuild search index", status: "succeeded", attempt: 1, maxAttempts: 3, startedAt: "2026-12-07T08:30:00Z", duration: 4_180 },
	{ id: "run_1", name: "Sync accounting", status: "queued", attempt: 1, maxAttempts: 5 },
];

function Demo() {
	return (
		<RunsTable
			withTableBorder
			runs={runs}
			statuses={["running", "failed", "succeeded"]}
			onRetry={() => new Promise((resolve) => setTimeout(resolve, 600))}
			onCancel={() => new Promise((resolve) => setTimeout(resolve, 600))}
		/>
	);
}
`;

const runs: Run[] = [
	{
		id: "run_4",
		name: "Send reminders",
		status: "running",
		attempt: 1,
		maxAttempts: 3,
		startedAt: "2026-12-07T09:14:00Z",
	},
	{
		id: "run_3",
		name: "Export invoices",
		status: "failed",
		attempt: 3,
		maxAttempts: 3,
		startedAt: "2026-12-07T09:02:00Z",
		duration: 92_400,
		error: "The storage bucket refused the upload: 403",
	},
	{
		id: "run_2",
		name: "Rebuild search index",
		status: "succeeded",
		attempt: 1,
		maxAttempts: 3,
		startedAt: "2026-12-07T08:30:00Z",
		duration: 4_180,
	},
	{ id: "run_1", name: "Sync accounting", status: "queued", attempt: 1, maxAttempts: 5 },
];

function Demo() {
	return (
		<RunsTable
			withTableBorder
			runs={runs}
			statuses={["running", "failed", "succeeded"]}
			onRetry={() => new Promise((resolve) => setTimeout(resolve, 600))}
			onCancel={() => new Promise((resolve) => setTimeout(resolve, 600))}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
