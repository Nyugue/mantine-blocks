import { Button, Group } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconPlus } from "@tabler/icons-react";
import type { PermissionMatrixPermission } from "../../PermissionMatrix/PermissionMatrix";
import { type RoleDraft, RoleEditor } from "../RoleEditor";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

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

const billingManager: RoleDraft = {
	name: "Billing manager",
	description: "Sends invoices and refunds payments",
	permissions: ["invoices.view", "invoices.send", "invoices.refund"],
};

const existingNames = ["Owner", "Admin", "Member", "Billing manager"];

const save = async (role: RoleDraft) => {
	await wait();

	if (role.permissions.includes("members.manage") && !role.permissions.includes("members.invite")) {
		throw new Error("A role that changes people's roles must also be able to invite them.");
	}
};

function Demo() {
	return (
		<Group justify="center">
			<RoleEditor mode="create" permissions={permissions} existingNames={existingNames} onSubmit={save}>
				<Button leftSection={<IconPlus size="1em" />}>New role</Button>
			</RoleEditor>
			<RoleEditor
				mode="edit"
				permissions={permissions}
				defaultValues={billingManager}
				existingNames={existingNames}
				onSubmit={save}
			>
				<Button variant="default">Edit Billing manager</Button>
			</RoleEditor>
		</Group>
	);
}

const code = `
import { Button, Group } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { type PermissionMatrixPermission, type RoleDraft, RoleEditor } from "mantine-saas-kit";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

const permissions: PermissionMatrixPermission[] = [
  { value: "invoices.view", group: "Invoices", label: "See invoices" },
  { value: "invoices.send", group: "Invoices", label: "Send invoices" },
  { value: "invoices.refund", group: "Invoices", label: "Refund payments", description: "Up to the plan's monthly limit" },
  { value: "members.invite", group: "Members", label: "Invite people" },
  { value: "members.manage", group: "Members", label: "Change roles and remove people" },
];

const billingManager: RoleDraft = {
  name: "Billing manager",
  description: "Sends invoices and refunds payments",
  permissions: ["invoices.view", "invoices.send", "invoices.refund"],
};

const existingNames = ["Owner", "Admin", "Member", "Billing manager"];

const save = async (role: RoleDraft) => {
  await wait();
  if (role.permissions.includes("members.manage") && !role.permissions.includes("members.invite")) {
    throw new Error("A role that changes people's roles must also be able to invite them.");
  }
};

function Demo() {
  return (
    <Group justify="center">
      <RoleEditor mode="create" permissions={permissions} existingNames={existingNames} onSubmit={save}>
        <Button leftSection={<IconPlus size="1em" />}>New role</Button>
      </RoleEditor>
      <RoleEditor
        mode="edit"
        permissions={permissions}
        defaultValues={billingManager}
        existingNames={existingNames}
        onSubmit={save}
      >
        <Button variant="default">Edit Billing manager</Button>
      </RoleEditor>
    </Group>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
