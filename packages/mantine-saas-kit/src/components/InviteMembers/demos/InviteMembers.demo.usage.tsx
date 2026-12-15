import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconUserPlus } from "@tabler/icons-react";
import { useState } from "react";
import type { Role, WorkspaceInvite, WorkspaceMember } from "../../../shared/members";
import { InviteMembers } from "../InviteMembers";

const roles: Role[] = [
	{ value: "owner", label: "Owner", disabledReason: "Ownership moves with a transfer" },
	{ value: "admin", label: "Admin" },
	{ value: "member", label: "Member" },
];

const members: WorkspaceMember[] = [
	{ id: 1, user: { name: "Ada Moreau", email: "ada@example.com" }, role: "owner", status: "active" },
	{ id: 2, user: { name: "Bilal Haddad", email: "bilal@example.com" }, role: "admin", status: "active" },
	{ id: 3, user: { name: "Chloé Martin", email: "chloe@example.com" }, role: "member", status: "suspended" },
];

function Demo() {
	const [invites, setInvites] = useState<WorkspaceInvite[]>([{ id: 1, email: "dan@example.com", role: "member" }]);

	return (
		<Stack align="center">
			<InviteMembers
				roles={roles}
				defaultRole="member"
				members={members}
				invites={invites}
				seatLimit={6}
				onSubmit={async ({ emails, role }) => {
					await new Promise((resolve) => setTimeout(resolve, 600));
					setInvites((current) => [...current, ...emails.map((email) => ({ id: email, email, role }))]);
				}}
			>
				<Button leftSection={<IconUserPlus size="1em" />}>Invite members</Button>
			</InviteMembers>
			<Text size="sm">Invited {invites.map((invite) => invite.email).join(", ")}</Text>
		</Stack>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { IconUserPlus } from "@tabler/icons-react";
import { InviteMembers, type Role, type WorkspaceInvite, type WorkspaceMember } from "mantine-saas-kit";
import { useState } from "react";

const roles: Role[] = [
  { value: "owner", label: "Owner", disabledReason: "Ownership moves with a transfer" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
];

const members: WorkspaceMember[] = [
  { id: 1, user: { name: "Ada Moreau", email: "ada@example.com" }, role: "owner", status: "active" },
  { id: 2, user: { name: "Bilal Haddad", email: "bilal@example.com" }, role: "admin", status: "active" },
  { id: 3, user: { name: "Chloé Martin", email: "chloe@example.com" }, role: "member", status: "suspended" },
];

function Demo() {
  const [invites, setInvites] = useState<WorkspaceInvite[]>([{ id: 1, email: "dan@example.com", role: "member" }]);

  return (
    <Stack align="center">
      <InviteMembers
        roles={roles}
        defaultRole="member"
        members={members}
        invites={invites}
        seatLimit={6}
        onSubmit={async ({ emails, role }) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setInvites((current) => [...current, ...emails.map((email) => ({ id: email, email, role }))]);
        }}
      >
        <Button leftSection={<IconUserPlus size="1em" />}>Invite members</Button>
      </InviteMembers>
      <Text size="sm">Invited {invites.map((invite) => invite.email).join(", ")}</Text>
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
