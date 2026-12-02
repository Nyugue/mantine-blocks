import { useCreate, useUpdate } from "@refinedev/core";
import { currentUserId, type Issue, type IssueEvent } from "./data";

export function useSaveIssue() {
	const { mutateAsync: update } = useUpdate<Issue>();
	const { mutateAsync: create } = useCreate<IssueEvent>();

	return async (issue: Issue, values: Partial<Issue>) => {
		const at = new Date().toISOString();
		const changes = Object.entries(values).map(([field, after]) => ({
			field,
			before: issue[field as keyof Issue] ?? null,
			after,
		}));

		await update({ resource: "issues", id: issue.id, values: { ...values, updatedAt: at } });
		await create({
			resource: "events",
			values: { issueId: issue.id, at, actorId: currentUserId, kind: "changed", changes },
		});
	};
}
