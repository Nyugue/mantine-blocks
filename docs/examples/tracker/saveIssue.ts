import { useCreate, useGetIdentity, useUpdate } from "@refinedev/core";
import type { Issue, IssueEvent, User } from "./data";

export function useSaveIssue() {
	const { mutateAsync: update } = useUpdate<Issue>();
	const { mutateAsync: create } = useCreate<IssueEvent>();
	const { data: me } = useGetIdentity<User>();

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
			values: { issueId: issue.id, at, actorId: me?.id, kind: "changed", changes },
		});
	};
}
