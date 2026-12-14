import type { MantineDemo } from "@mantinex/demo";
import { type RunAttempt, RunAttempts } from "../RunAttempts";

const code = `
import { type RunAttempt, RunAttempts } from "mantine-saas-kit";

const attempts: RunAttempt[] = [
	{
		number: 1,
		status: "failed",
		startedAt: "2026-12-07T09:02:00Z",
		duration: 30_000,
		error: "TimeoutError: the storage bucket didn't answer in 30 s",
	},
	{
		number: 2,
		status: "failed",
		startedAt: "2026-12-07T09:04:00Z",
		duration: 812,
		error: "The storage bucket refused the upload: 403",
	},
	{ number: 3, status: "succeeded", startedAt: "2026-12-07T09:10:00Z", duration: 4_180 },
];

function Demo() {
	return <RunAttempts attempts={attempts} />;
}
`;

const attempts: RunAttempt[] = [
	{
		number: 1,
		status: "failed",
		startedAt: "2026-12-07T09:02:00Z",
		duration: 30_000,
		error: "TimeoutError: the storage bucket didn't answer in 30 s",
	},
	{
		number: 2,
		status: "failed",
		startedAt: "2026-12-07T09:04:00Z",
		duration: 812,
		error: "The storage bucket refused the upload: 403",
	},
	{ number: 3, status: "succeeded", startedAt: "2026-12-07T09:10:00Z", duration: 4_180 },
];

function Demo() {
	return <RunAttempts attempts={attempts} />;
}

export const usage: MantineDemo = { type: "code", component: Demo, code };
