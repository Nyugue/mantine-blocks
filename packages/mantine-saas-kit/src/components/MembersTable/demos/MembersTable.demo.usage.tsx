import type { MantineDemo } from "@mantinex/demo";
import { useState } from "react";
import type { Role, WorkspaceInvite, WorkspaceMember } from "../../../shared/members";
import { MembersTable } from "../MembersTable";

const roles: Role[] = [
	{ value: "owner", label: "Owner", disabledReason: "Ownership moves with a transfer, in the workspace settings" },
	{ value: "admin", label: "Admin" },
	{ value: "member", label: "Member" },
];

const hour = 3_600_000;
const now = Date.now();

const initialMembers: WorkspaceMember[] = [
	{
		id: "usr_1",
		user: { name: "Ada Moreau", email: "ada@example.com" },
		role: "owner",
		status: "active",
		mfa: true,
		lastActiveAt: new Date(now - hour / 4),
	},
	{
		id: "usr_2",
		user: { name: "Bilal Haddad", email: "bilal@example.com" },
		role: "admin",
		status: "active",
		mfa: true,
		lastActiveAt: new Date(now - 3 * hour),
	},
	{
		id: "usr_3",
		user: { name: "Chen Wei", email: "chen@example.com" },
		role: "member",
		status: "active",
		mfa: false,
		lastActiveAt: new Date(now - 50 * hour),
	},
	{
		id: "usr_4",
		user: { name: "Dana Okafor", email: "dana@example.com" },
		role: "member",
		status: "suspended",
		mfa: true,
		lastActiveAt: new Date(now - 400 * hour),
	},
];

const initialInvites: WorkspaceInvite[] = [{ id: "inv_1", email: "emil@example.com", role: "member" }];

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function Demo() {
	const [members, setMembers] = useState(initialMembers);
	const [invites, setInvites] = useState(initialInvites);

	const change = (id: WorkspaceMember["id"], values: Partial<WorkspaceMember>) =>
		setMembers((current) => current.map((member) => (member.id === id ? { ...member, ...values } : member)));

	return (
		<MembersTable
			members={members}
			invites={invites}
			roles={roles}
			currentUserId="usr_1"
			onRoleChange={async (member, role) => {
				await wait();
				change(member.id, { role });
			}}
			onResetMfa={async (member) => {
				await wait();
				change(member.id, { mfa: false });
			}}
			onSuspend={async (member) => {
				await wait();
				change(member.id, { status: "suspended" });
			}}
			onReactivate={async (member) => {
				await wait();
				change(member.id, { status: "active" });
			}}
			onResendInvite={wait}
			onRemove={async (member) => {
				await wait();
				setMembers((current) => current.filter((candidate) => candidate.id !== member.id));
			}}
			onRevokeInvite={async (invite) => {
				await wait();
				setInvites((current) => current.filter((candidate) => candidate.id !== invite.id));
			}}
		/>
	);
}

const code = `
import type { Role, WorkspaceInvite, WorkspaceMember } from "mantine-saas-kit";
import { MembersTable } from "mantine-saas-kit";
import { useState } from "react";

const roles: Role[] = [
  { value: "owner", label: "Owner", disabledReason: "Ownership moves with a transfer, in the workspace settings" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
];

const hour = 3_600_000;
const now = Date.now();

const initialMembers: WorkspaceMember[] = [
  {
    id: "usr_1",
    user: { name: "Ada Moreau", email: "ada@example.com" },
    role: "owner",
    status: "active",
    mfa: true,
    lastActiveAt: new Date(now - hour / 4),
  },
  {
    id: "usr_2",
    user: { name: "Bilal Haddad", email: "bilal@example.com" },
    role: "admin",
    status: "active",
    mfa: true,
    lastActiveAt: new Date(now - 3 * hour),
  },
  {
    id: "usr_3",
    user: { name: "Chen Wei", email: "chen@example.com" },
    role: "member",
    status: "active",
    mfa: false,
    lastActiveAt: new Date(now - 50 * hour),
  },
  {
    id: "usr_4",
    user: { name: "Dana Okafor", email: "dana@example.com" },
    role: "member",
    status: "suspended",
    mfa: true,
    lastActiveAt: new Date(now - 400 * hour),
  },
];

const initialInvites: WorkspaceInvite[] = [{ id: "inv_1", email: "emil@example.com", role: "member" }];

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

function Demo() {
  const [members, setMembers] = useState(initialMembers);
  const [invites, setInvites] = useState(initialInvites);

  const change = (id: WorkspaceMember["id"], values: Partial<WorkspaceMember>) =>
    setMembers((current) => current.map((member) => (member.id === id ? { ...member, ...values } : member)));

  return (
    <MembersTable
      members={members}
      invites={invites}
      roles={roles}
      currentUserId="usr_1"
      onRoleChange={async (member, role) => {
        await wait();
        change(member.id, { role });
      }}
      onResetMfa={async (member) => {
        await wait();
        change(member.id, { mfa: false });
      }}
      onSuspend={async (member) => {
        await wait();
        change(member.id, { status: "suspended" });
      }}
      onReactivate={async (member) => {
        await wait();
        change(member.id, { status: "active" });
      }}
      onResendInvite={wait}
      onRemove={async (member) => {
        await wait();
        setMembers((current) => current.filter((candidate) => candidate.id !== member.id));
      }}
      onRevokeInvite={async (invite) => {
        await wait();
        setInvites((current) => current.filter((candidate) => candidate.id !== invite.id));
      }}
    />
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
