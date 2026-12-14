import { Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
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

function Demo() {
	const [saved, setSaved] = useState<RoleDraft | null>(null);

	return (
		<Stack maw={560}>
			<RoleEditor
				permissions={permissions}
				defaultValue={billingManager}
				existingNames={["Owner", "Admin", "Member"]}
				onSave={async (role) => {
					await wait();
					if (role.permissions.includes("members.manage") && !role.permissions.includes("members.invite")) {
						throw new Error("A role that changes people's roles must also be able to invite them.");
					}
					setSaved(role);
				}}
			/>
			{saved && (
				<Text size="sm" c="dimmed">
					Saved {saved.name} with {saved.permissions.length} permissions
				</Text>
			)}
		</Stack>
	);
}

const code = `
import { Stack, Text } from "@mantine/core";
import { type PermissionMatrixPermission, type RoleDraft, RoleEditor } from "mantine-saas-kit";
import { useState } from "react";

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

function Demo() {
  const [saved, setSaved] = useState<RoleDraft | null>(null);

  return (
    <Stack maw={560}>
      <RoleEditor
        permissions={permissions}
        defaultValue={billingManager}
        existingNames={["Owner", "Admin", "Member"]}
        onSave={async (role) => {
          await wait();
          if (role.permissions.includes("members.manage") && !role.permissions.includes("members.invite")) {
            throw new Error("A role that changes people's roles must also be able to invite them.");
          }
          setSaved(role);
        }}
      />
      {saved && (
        <Text size="sm" c="dimmed">
          Saved {saved.name} with {saved.permissions.length} permissions
        </Text>
      )}
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
