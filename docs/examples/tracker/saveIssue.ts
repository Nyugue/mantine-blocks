import { auth, backend } from "./backend";
import type { Issue } from "./data";

export async function saveIssue(issue: Issue, values: Partial<Issue>) {
	const at = new Date().toISOString();
	const changes = Object.entries(values).map(([field, after]) => ({
		field,
		before: issue[field as keyof Issue] ?? null,
		after,
	}));

	await backend.issues.update(issue.id, { ...values, updatedAt: at });
	await backend.events.create({ issueId: issue.id, at, actorId: auth.userId() ?? undefined, kind: "changed", changes });
}
