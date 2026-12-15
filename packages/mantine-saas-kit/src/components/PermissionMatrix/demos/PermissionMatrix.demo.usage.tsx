import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { Role } from "../../../shared/members";
import { PermissionMatrix, type PermissionMatrixPermission, type PermissionMatrixValue } from "../PermissionMatrix";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const roles: Role[] = [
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
	{
		value: "workspace.delete",
		group: "Workspace",
		label: "Delete the workspace",
		disabledReason: "Only the owner can delete the workspace",
	},
];

const all = permissions.map((permission) => permission.value);

function Demo() {
	const [value, setValue] = useState<PermissionMatrixValue>({
		owner: all,
		admin: ["invoices.view", "invoices.send", "invoices.refund", "members.invite", "members.manage"],
		member: ["invoices.view", "invoices.send", "members.invite"],
		guest: ["invoices.view"],
	});

	return (
		<PermissionMatrix
			roles={roles}
			permissions={permissions}
			value={value}
			onChange={async (next) => {
				await wait();

				if (!next.admin?.includes("members.manage")) {
					throw new Error("Admins keep the right to change roles, or no one but the owner could.");
				}

				setValue(next);
			}}
		/>
	);
}

const code = `
import { PermissionMatrix, type PermissionMatrixPermission, type PermissionMatrixValue, type Role } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const roles: Role[] = [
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
  {
    value: "workspace.delete",
    group: "Workspace",
    label: "Delete the workspace",
    disabledReason: "Only the owner can delete the workspace",
  },
];

const all = permissions.map((permission) => permission.value);

function Demo() {
  const [value, setValue] = useState<PermissionMatrixValue>({
    owner: all,
    admin: ["invoices.view", "invoices.send", "invoices.refund", "members.invite", "members.manage"],
    member: ["invoices.view", "invoices.send", "members.invite"],
    guest: ["invoices.view"],
  });

  return (
    <PermissionMatrix
      roles={roles}
      permissions={permissions}
      value={value}
      onChange={async (next) => {
        await wait();
        if (!next.admin?.includes("members.manage")) {
          throw new Error("Admins keep the right to change roles, or no one but the owner could.");
        }
        setValue(next);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
