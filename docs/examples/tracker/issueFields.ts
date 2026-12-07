import type { FieldDefinition } from "mantine-blocks/core";
import { useMemo } from "react";
import { labels, priorities, statuses, type User } from "./data";
import type { IssueFields } from "./IssueDrawer";

const statusOptions = Object.entries(statuses).map(([value, label]) => ({ value, label }));
const priorityOptions = priorities.map(({ value, label }) => ({ value: `${value}`, label }));
const labelOptions = labels.map((label) => ({ value: label, label }));

export function useIssueFields(users: User[]) {
	return useMemo(
		() =>
			({
				status: {
					name: "status",
					label: "Status",
					type: "enum",
					options: statusOptions,
					statusNamespace: "issue",
					filterable: true,
				},
				priority: {
					name: "priority",
					label: "Priority",
					type: "enum",
					options: priorityOptions,
					sortable: true,
					filterable: true,
				},
				assigneeId: {
					name: "assigneeId",
					label: "Assignee",
					type: "relation",
					options: users.filter((user) => !user.removedAt).map(({ id, name }) => ({ value: id, label: name })),
				},
				labels: { name: "labels", label: "Labels", type: "enum", options: labelOptions, filterable: true },
				estimate: { name: "estimate", label: "Estimate", type: "number", filterable: true },
				updatedAt: { name: "updatedAt", label: "Updated", type: "datetime", sortable: true, filterable: true },
			}) satisfies Record<string, FieldDefinition> & IssueFields,
		[users],
	);
}
