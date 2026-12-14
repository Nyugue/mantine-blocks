import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import {
	PermissionMatrix,
	type PermissionMatrixPermission,
	type PermissionMatrixRole,
	type PermissionMatrixValue,
} from "../PermissionMatrix";

const roles: PermissionMatrixRole[] = [
	{ value: "owner", label: "Owner", disabledReason: "The owner can do everything" },
	{ value: "admin", label: "Admin" },
	{ value: "member", label: "Member" },
	{ value: "guest", label: "Guest" },
];

const permissions: PermissionMatrixPermission[] = [
	{ value: "invoices.view", group: "Invoices", label: "See invoices" },
	{ value: "invoices.send", group: "Invoices", label: "Send invoices" },
	{
		value: "invoices.refund",
		group: "Invoices",
		label: "Refund payments",
		description: "Up to the plan's monthly limit",
	},
	{ value: "members.invite", group: "Members", label: "Invite people" },
	{ value: "members.manage", group: "Members", label: "Change roles and remove people" },
];

const all = permissions.map((permission) => permission.value);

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
import { PermissionMatrix, type PermissionMatrixPermission, type PermissionMatrixRole, type PermissionMatrixValue } from "mantine-saas-kit";
import { useState } from "react";

const roles: PermissionMatrixRole[] = [
  { value: "owner", label: "Owner", disabledReason: "The owner can do everything" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "guest", label: "Guest" },
];

const permissions: PermissionMatrixPermission[] = [
  { value: "invoices.view", group: "Invoices", label: "See invoices" },
  { value: "invoices.send", group: "Invoices", label: "Send invoices" },
  { value: "invoices.refund", group: "Invoices", label: "Refund payments", description: "Up to the plan's monthly limit" },
  { value: "members.invite", group: "Members", label: "Invite people" },
  { value: "members.manage", group: "Members", label: "Change roles and remove people" },
];

const all = permissions.map((permission) => permission.value);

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
