import type { MantineDemo } from "@mantinex/demo";
import { type Run, RunsTable } from "../RunsTable";

const code = `
import { type Run, RunsTable } from "mantine-blocks";

const runs: Run[] = [
	{ id: "run_5", name: "Send reminders", status: "running", attempt: 1, maxAttempts: 3, startedAt: "2026-12-07T09:14:00Z", progress: 64 },
	{
		id: "run_4",
		name: "Export customers",
		status: "succeeded",
		attempt: 1,
		startedAt: "2026-12-07T09:10:00Z",
		duration: 12_300,
		fileUrl: "https://example.com/exports/customers.csv",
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
	{ id: "run_2", name: "Rebuild search index", status: "succeeded", attempt: 1, maxAttempts: 3, startedAt: "2026-12-07T08:30:00Z", duration: 4_180 },
	{ id: "run_1", name: "Sync accounting", status: "queued", attempt: 1, maxAttempts: 5 },
];

function Demo() {
	return (
		<RunsTable
			runs={runs}
			onRetry={() => new Promise((resolve) => setTimeout(resolve, 600))}
			onCancel={() => new Promise((resolve) => setTimeout(resolve, 600))}
		/>
	);
}
`;

const runs: Run[] = [
	{
		id: "run_5",
		name: "Send reminders",
		status: "running",
		attempt: 1,
		maxAttempts: 3,
		startedAt: "2026-12-07T09:14:00Z",
		progress: 64,
	},
	{
		id: "run_4",
		name: "Export customers",
		status: "succeeded",
		attempt: 1,
		startedAt: "2026-12-07T09:10:00Z",
		duration: 12_300,
		fileUrl: "https://example.com/exports/customers.csv",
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
			runs={runs}
			onRetry={() => new Promise((resolve) => setTimeout(resolve, 600))}
			onCancel={() => new Promise((resolve) => setTimeout(resolve, 600))}
		/>
	);
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
