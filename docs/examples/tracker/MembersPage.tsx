import { Button, Group, Stack, Text, Title } from "@mantine/core";
import { IconUserPlus } from "@tabler/icons-react";
import {
	InviteMembers,
	type MemberRole,
	MembersTable,
	ResourceGate,
	useAccess,
	useFormatSettings,
	useResourceList,
	useResourceRecord,
	type WorkspaceMember,
} from "mantine-blocks";
import { formatCount } from "mantine-blocks/core";
import { backend } from "./backend";
import type { Invite, Role, Subscription, User } from "./data";
import { useMe } from "./resources";

const memberForms = { one: "member", other: "members" };

const inviteKey = (id: Invite["id"]) => `invite-${id}`;

export function meta() {
	return [{ title: "Members | Tracker example | Mantine blocks" }];
}

export default function MembersPage() {
	const [{ locale }] = useFormatSettings();
	const me = useMe();
	const { records: users } = useResourceList<User>({ resource: "users" });
	const { records: invites } = useResourceList<Invite>({
		resource: "invites",
		sort: { field: "invitedAt", direction: "desc" },
	});
	const { records: roleList } = useResourceList<Role>({ resource: "roles" });
	const { record: subscription } = useResourceRecord<Subscription>({ resource: "subscriptions", id: "current" });
	const invite = useAccess({ resource: "members", action: "invite" });
	const manage = useAccess({ resource: "members", action: "manage" });

	const roles = roleList.map(
		(role): MemberRole => ({
			value: role.id,
			label: role.name,
			disabledReason: role.locked,
		}),
	);
	const canInvite = invite.can;
	const canManage = manage.can;

	const current = users.filter((user) => !user.removedAt);

	const members: WorkspaceMember[] = [
		...current.map(
			(user): WorkspaceMember => ({
				id: user.id,
				user,
				role: user.role,
				status: "active",
				twoStep: user.twoStep,
				lastActiveAt: user.lastActiveAt,
			}),
		),
		...invites.map(
			(invite): WorkspaceMember => ({
				id: inviteKey(invite.id),
				user: { name: invite.email, email: invite.email },
				role: invite.role,
				status: "invited",
				lastActiveAt: null,
			}),
		),
	];

	const inviteOf = (member: WorkspaceMember) => invites.find((invite) => inviteKey(invite.id) === member.id);

	const updateUser = async (member: WorkspaceMember, values: Partial<User>) => {
		await backend.users.update(member.id, values);
	};

	const changeRole = (member: WorkspaceMember, role: string) => updateUser(member, { role: role as User["role"] });

	const resetTwoStep = (member: WorkspaceMember) => updateUser(member, { twoStep: false });

	const removeMember = async (member: WorkspaceMember) => {
		await backend.issues.updateMany(
			{ where: { field: "assigneeId", operator: "is", value: member.id } },
			{ assigneeId: null },
		);
		await updateUser(member, { removedAt: new Date().toISOString() });
	};

	const resendInvite = async (member: WorkspaceMember) => {
		await backend.invites.update(inviteOf(member)?.id ?? 0, { invitedAt: new Date().toISOString() });
	};

	const revokeInvite = async (member: WorkspaceMember) => {
		await backend.invites.remove(inviteOf(member)?.id ?? 0);
	};

	return (
		<Stack gap="md">
			<Group justify="space-between" wrap="nowrap">
				<div>
					<Title order={3}>Members</Title>
					<Text size="sm" c="dimmed">
						{formatCount(current.length, memberForms, locale)}
					</Text>
				</div>
				<InviteMembers
					roles={roles}
					defaultRole="member"
					seats={subscription && { used: members.length, total: subscription.seats }}
					existingEmails={members.map((member) => member.user.email ?? "")}
					onSubmit={async ({ emails, role }) => {
						for (const email of emails)
							await backend.invites.create({
								email,
								role: role as Invite["role"],
								invitedAt: new Date().toISOString(),
							});
					}}
				>
					<ResourceGate resource="members" action="invite">
						<Button size="xs" leftSection={<IconUserPlus size="1em" />}>
							Invite
						</Button>
					</ResourceGate>
				</InviteMembers>
			</Group>

			<MembersTable
				withTableBorder
				borderRadius="md"
				members={members}
				roles={roles}
				currentUserId={me?.id}
				onRoleChange={canManage ? changeRole : undefined}
				onResetTwoStep={canManage ? resetTwoStep : undefined}
				onRemove={canManage ? removeMember : undefined}
				onResendInvite={canInvite ? resendInvite : undefined}
				onRevokeInvite={canInvite ? revokeInvite : undefined}
				removeConsequence={(name) => `${name} loses access straight away, and their issues become unassigned.`}
			/>
		</Stack>
	);
}
