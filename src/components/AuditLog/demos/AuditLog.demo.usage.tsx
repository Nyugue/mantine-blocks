import { Anchor } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { type AuditEvent, AuditLog } from "../AuditLog";

const events: AuditEvent[] = [
	{
		id: 4,
		at: "2026-11-30T16:42:00Z",
		actor: { type: "user", name: "Hana Kobayashi" },
		action: "Canceled the subscription",
		target: <Anchor href="#">Orbit Labs</Anchor>,
		source: "203.0.113.24",
		changes: [
			{ field: "status", label: "Status", before: "Active", after: "Canceled" },
			{ field: "mrr", label: "MRR", before: "€240.00", after: "€0.00" },
		],
	},
	{
		id: 3,
		at: "2026-11-30T13:05:00Z",
		actor: { type: "api_key", name: "Support tool" },
		action: "Changed the owner",
		target: <Anchor href="#">Cedar Foods</Anchor>,
		source: "198.51.100.7",
		changes: [{ field: "owner", label: "Owner", before: "Mateo Rossi", after: "Priya Nair" }],
	},
	{
		id: 2,
		at: "2026-11-29T14:31:00Z",
		actor: { type: "system", name: "billing" },
		action: "Marked the account past due",
		target: <Anchor href="#">Summit Freight</Anchor>,
		changes: [{ field: "status", label: "Status", before: "Active", after: "Past due" }],
	},
	{
		id: 1,
		at: "2026-11-28T15:18:00Z",
		actor: { type: "user", name: "Mateo Rossi" },
		action: "Sent a statement",
		target: <Anchor href="#">Juniper Studio</Anchor>,
		source: "203.0.113.81",
	},
];

function Demo() {
	return <AuditLog withTableBorder borderRadius="md" events={events} />;
}

const code = `
import { Anchor } from "@mantine/core";
import { type AuditEvent, AuditLog } from "mantine-blocks/datatable";

const events: AuditEvent[] = [
  {
    id: 4,
    at: "2026-11-30T16:42:00Z",
    actor: { type: "user", name: "Hana Kobayashi" },
    action: "Canceled the subscription",
    target: <Anchor href="#">Orbit Labs</Anchor>,
    source: "203.0.113.24",
    changes: [
      { field: "status", label: "Status", before: "Active", after: "Canceled" },
      { field: "mrr", label: "MRR", before: "€240.00", after: "€0.00" },
    ],
  },
  {
    id: 3,
    at: "2026-11-30T13:05:00Z",
    actor: { type: "api_key", name: "Support tool" },
    action: "Changed the owner",
    target: <Anchor href="#">Cedar Foods</Anchor>,
    source: "198.51.100.7",
    changes: [{ field: "owner", label: "Owner", before: "Mateo Rossi", after: "Priya Nair" }],
  },
  {
    id: 2,
    at: "2026-11-29T14:31:00Z",
    actor: { type: "system", name: "billing" },
    action: "Marked the account past due",
    target: <Anchor href="#">Summit Freight</Anchor>,
    changes: [{ field: "status", label: "Status", before: "Active", after: "Past due" }],
  },
  {
    id: 1,
    at: "2026-11-28T15:18:00Z",
    actor: { type: "user", name: "Mateo Rossi" },
    action: "Sent a statement",
    target: <Anchor href="#">Juniper Studio</Anchor>,
    source: "203.0.113.81",
  },
];

function Demo() {
  return <AuditLog withTableBorder borderRadius="md" events={events} />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
