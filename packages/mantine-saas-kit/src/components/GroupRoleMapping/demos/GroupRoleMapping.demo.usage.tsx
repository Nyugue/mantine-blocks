import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { Role } from "../../../shared/members";
import { type GroupMapping, GroupRoleMapping, type IdentityGroup } from "../GroupRoleMapping";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const groups: IdentityGroup[] = [
	{ value: "it-admins", label: "IT admins", description: "3 people" },
	{ value: "engineering", label: "Engineering", description: "42 people" },
	{ value: "finance", label: "Finance", description: "8 people" },
	{ value: "contractors", label: "Contractors", description: "15 people" },
];

const roles: Role[] = [
	{ value: "owner", label: "Owner", disabledReason: "The owner is set by hand" },
	{ value: "admin", label: "Admin" },
	{ value: "member", label: "Member" },
	{ value: "guest", label: "Guest" },
];

const firstMappings: GroupMapping[] = [
	{ group: "it-admins", role: "admin" },
	{ group: "engineering", role: "member" },
];

function Demo() {
	const [mappings, setMappings] = useState(firstMappings);

	return (
		<GroupRoleMapping
			maw={720}
			groups={groups}
			roles={roles}
			value={mappings}
			onChange={async (next) => {
				await wait();
				setMappings(next);
			}}
		/>
	);
}

const code = `
import { type GroupMapping, GroupRoleMapping, type IdentityGroup, type Role } from "mantine-saas-kit";
import { useState } from "react";

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

const groups: IdentityGroup[] = [
  { value: "it-admins", label: "IT admins", description: "3 people" },
  { value: "engineering", label: "Engineering", description: "42 people" },
  { value: "finance", label: "Finance", description: "8 people" },
  { value: "contractors", label: "Contractors", description: "15 people" },
];

const roles: Role[] = [
  { value: "owner", label: "Owner", disabledReason: "The owner is set by hand" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "guest", label: "Guest" },
];

const firstMappings: GroupMapping[] = [
  { group: "it-admins", role: "admin" },
  { group: "engineering", role: "member" },
];

function Demo() {
  const [mappings, setMappings] = useState(firstMappings);

  return (
    <GroupRoleMapping
      maw={720}
      groups={groups}
      roles={roles}
      value={mappings}
      onChange={async (next) => {
        await wait();
        setMappings(next);
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
