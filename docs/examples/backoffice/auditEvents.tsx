import { type ActivityItem, type Actor, DateText, type DiffChange, MoneyText } from "mantine-blocks";
import type { AuditEvent } from "mantine-blocks/datatable";
import { ResourceLink } from "mantine-blocks/refine";
import type { ReactNode } from "react";
import { countryOptions } from "./customerFields";
import {
	type AuditEntry,
	auditActions,
	type CustomerStatus,
	customerStatuses,
	type Plan,
	plans,
	type Staff,
} from "./data";

const changedFields: Record<string, { label: string; render?: (value: unknown, staff: Staff[]) => ReactNode }> = {
	name: { label: "Name" },
	email: { label: "Billing email" },
	country: { label: "Country", render: (value) => countryOptions.find((option) => option.value === value)?.label },
	seats: { label: "Seats" },
	status: { label: "Status", render: (value) => customerStatuses[value as CustomerStatus] },
	plan: { label: "Plan", render: (value) => plans[value as Plan].label },
	mrr: { label: "MRR", render: (value) => <MoneyText amount={Number(value)} currency="EUR" /> },
	trialEndsAt: { label: "Trial ends", render: (value) => <DateText value={String(value)} /> },
	lastStatementAt: { label: "Last statement", render: (value) => <DateText value={String(value)} format="datetime" /> },
	ownerId: { label: "Owner", render: (value, staff) => staff.find((member) => member.id === value)?.name },
};

const actorOf = (entry: AuditEntry, staff: Staff[]): Actor =>
	entry.actorId === "billing"
		? { type: "system", name: "billing" }
		: { type: "user", name: staff.find((member) => member.id === entry.actorId)?.name ?? "" };

const changesOf = (entry: AuditEntry, staff: Staff[]): DiffChange[] =>
	entry.changes.map(({ field, before, after }) => {
		const { label, render } = changedFields[field] ?? { label: field };

		return { field, label, before, after, render: render && ((value: unknown) => render(value, staff)) };
	});

export function auditEvent(entry: AuditEntry, staff: Staff[]): AuditEvent {
	return {
		id: entry.id,
		at: entry.at,
		actor: actorOf(entry, staff),
		action: auditActions[entry.action],
		target: <ResourceLink id={entry.customerId} />,
		source: entry.ip,
		changes: changesOf(entry, staff),
	};
}

export function activityItem(entry: AuditEntry, staff: Staff[]): ActivityItem {
	const action = auditActions[entry.action];

	return {
		id: entry.id,
		at: entry.at,
		actor: actorOf(entry, staff),
		title: action.charAt(0).toLowerCase() + action.slice(1),
		changes: changesOf(entry, staff),
	};
}
