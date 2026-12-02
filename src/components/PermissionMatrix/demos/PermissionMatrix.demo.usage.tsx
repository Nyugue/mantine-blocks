import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import {
	PermissionMatrix,
	type PermissionMatrixPermission,
	type PermissionMatrixRole,
	type PermissionMatrixValue,
} from "../PermissionMatrix";

const roles: PermissionMatrixRole[] = [
	{ id: "owner", name: "Owner", disabledReason: "The owner can do everything" },
	{ id: "admin", name: "Admin" },
	{ id: "member", name: "Member" },
	{ id: "guest", name: "Guest" },
];

const permissions: PermissionMatrixPermission[] = [
	{ key: "invoices.view", group: "Invoices", label: "See invoices" },
	{ key: "invoices.send", group: "Invoices", label: "Send invoices" },
	{
		key: "invoices.refund",
		group: "Invoices",
		label: "Refund payments",
		description: "Up to the plan's monthly limit",
	},
	{ key: "members.invite", group: "Members", label: "Invite people" },
	{ key: "members.manage", group: "Members", label: "Change roles and remove people" },
];

const all = permissions.map((permission) => permission.key);

function Demo() {
	const [value, setValue] = useState<PermissionMatrixValue>({
		owner: all,
		admin: all,
		member: ["invoices.view", "invoices.send", "members.invite"],
		guest: ["invoices.view"],
	});

	return <PermissionMatrix roles={roles} permissions={permissions} value={value} onChange={setValue} />;
}

const code = `
import { PermissionMatrix, type PermissionMatrixPermission, type PermissionMatrixRole, type PermissionMatrixValue } from "mantine-blocks";
import { useState } from "react";

const roles: PermissionMatrixRole[] = [
  { id: "owner", name: "Owner", disabledReason: "The owner can do everything" },
  { id: "admin", name: "Admin" },
  { id: "member", name: "Member" },
  { id: "guest", name: "Guest" },
];

const permissions: PermissionMatrixPermission[] = [
  { key: "invoices.view", group: "Invoices", label: "See invoices" },
  { key: "invoices.send", group: "Invoices", label: "Send invoices" },
  { key: "invoices.refund", group: "Invoices", label: "Refund payments", description: "Up to the plan's monthly limit" },
  { key: "members.invite", group: "Members", label: "Invite people" },
  { key: "members.manage", group: "Members", label: "Change roles and remove people" },
];

const all = permissions.map((permission) => permission.key);

function Demo() {
  const [value, setValue] = useState<PermissionMatrixValue>({
    owner: all,
    admin: all,
    member: ["invoices.view", "invoices.send", "members.invite"],
    guest: ["invoices.view"],
  });

  return <PermissionMatrix roles={roles} permissions={permissions} value={value} onChange={setValue} />;
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
