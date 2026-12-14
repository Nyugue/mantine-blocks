import { Button, Stack, Text } from "@mantine/core";
import type { MantineDemo } from "@mantinex/demo";
import { IconUserPlus } from "@tabler/icons-react";
import { useState } from "react";
import type { MemberRole } from "../../../shared/members";
import { InviteMembers } from "../InviteMembers";

const roles: MemberRole[] = [
	{ value: "owner", label: "Owner", disabledReason: "Ownership moves with a transfer" },
	{ value: "admin", label: "Admin" },
	{ value: "member", label: "Member" },
];

function Demo() {
	const [sent, setSent] = useState<string[]>([]);

	return (
		<Stack align="center">
			<InviteMembers
				roles={roles}
				defaultRole="member"
				existingEmails={["ada@example.com", "bilal@example.com", ...sent]}
				seats={{ used: 8 + sent.length, total: 10 }}
				onSubmit={async ({ emails }) => {
					await new Promise((resolve) => setTimeout(resolve, 600));
					setSent((current) => [...current, ...emails]);
				}}
			>
				<Button leftSection={<IconUserPlus size="1em" />}>Invite members</Button>
			</InviteMembers>
			{sent.length > 0 && <Text size="sm">Invited {sent.join(", ")}</Text>}
		</Stack>
	);
}

const code = `
import { Button, Stack, Text } from "@mantine/core";
import { IconUserPlus } from "@tabler/icons-react";
import { InviteMembers, type MemberRole } from "mantine-saas-kit";
import { useState } from "react";

const roles: MemberRole[] = [
  { value: "owner", label: "Owner", disabledReason: "Ownership moves with a transfer" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
];

function Demo() {
  const [sent, setSent] = useState<string[]>([]);

  return (
    <Stack align="center">
      <InviteMembers
        roles={roles}
        defaultRole="member"
        existingEmails={["ada@example.com", "bilal@example.com", ...sent]}
        seats={{ used: 8 + sent.length, total: 10 }}
        onSubmit={async ({ emails }) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          setSent((current) => [...current, ...emails]);
        }}
      >
        <Button leftSection={<IconUserPlus size="1em" />}>Invite members</Button>
      </InviteMembers>
      {sent.length > 0 && <Text size="sm">Invited {sent.join(", ")}</Text>}
    </Stack>
  );
}
`;

export const usage: MantineDemo = { type: "code", component: Demo, code };
