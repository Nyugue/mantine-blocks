import { Button, Group, Stack, Text, Title } from "@mantine/core";
import { useCreate, useDelete, useGetIdentity, useList, useOne, useUpdate, useUpdateMany } from "@refinedev/core";
import { IconUserPlus } from "@tabler/icons-react";
import { InviteMembers, type MemberRole, useFormatSettings, type WorkspaceMember } from "mantine-blocks";
import { formatCount } from "mantine-blocks/core";
import { MembersTable } from "mantine-blocks/datatable";
import { PermissionGate, useAccess } from "mantine-blocks/refine";
import type { Invite, Role, Subscription, User } from "./data";

const memberForms = { one: "member", other: "members" };

const inviteKey = (id: Invite["id"]) => `invite-${id}`;

export function meta() {
	return [{ title: "Members | Tracker example | Mantine blocks" }];
}

export default function MembersPage() {
	const [{ locale }] = useFormatSettings();
	const { data: me } = useGetIdentity<User>();
	const { result: users, query: usersQuery } = useList<User>({ resource: "users", pagination: { mode: "off" } });
	const { result: invites, query: invitesQuery } = useList<Invite>({
		resource: "invites",
		pagination: { mode: "off" },
		sorters: [{ field: "invitedAt", order: "desc" }],
	});
	const { result: roleList } = useList<Role>({ resource: "roles", pagination: { mode: "off" } });
	const { result: subscription } = useOne<Subscription>({ resource: "subscriptions", id: "current" });
	const invite = useAccess({ resource: "members", action: "invite" });
	const manage = useAccess({ resource: "members", action: "manage" });
	const { mutateAsync: update } = useUpdate();
	const { mutateAsync: updateMany } = useUpdateMany();
	const { mutateAsync: create } = useCreate();
	const { mutateAsync: remove } = useDelete();

	const roles = roleList.data.map(
		(role): MemberRole => ({
			value: role.id,
			label: role.name,
			disabledReason: role.locked,
		}),
	);
	const canInvite = invite.can;
	const canManage = manage.can;

	const current = users.data.filter((user) => !user.removedAt);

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
		...invites.data.map(
			(invite): WorkspaceMember => ({
				id: inviteKey(invite.id),
				user: { name: invite.email, email: invite.email },
				role: invite.role,
				status: "invited",
				lastActiveAt: null,
			}),
		),
	];

	const inviteOf = (member: WorkspaceMember) => invites.data.find((invite) => inviteKey(invite.id) === member.id);

	const updateUser = async (member: WorkspaceMember, values: Partial<User>) => {
		await update({ resource: "users", id: member.id, values });
		await usersQuery.refetch();
	};

	const changeRole = (member: WorkspaceMember, role: string) => updateUser(member, { role: role as User["role"] });

	const resetTwoStep = (member: WorkspaceMember) => updateUser(member, { twoStep: false });

	const removeMember = async (member: WorkspaceMember) => {
		await updateMany({
			resource: "issues",
			ids: [],
			meta: { filters: [{ field: "assigneeId", operator: "eq", value: member.id }] },
			values: { assigneeId: null },
		});
		await updateUser(member, { removedAt: new Date().toISOString() });
	};

	const resendInvite = async (member: WorkspaceMember) => {
		await update({
			resource: "invites",
			id: inviteOf(member)?.id ?? 0,
			values: { invitedAt: new Date().toISOString() },
		});
	};

	const revokeInvite = async (member: WorkspaceMember) => {
		await remove({ resource: "invites", id: inviteOf(member)?.id ?? 0 });
		await invitesQuery.refetch();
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
							await create({ resource: "invites", values: { email, role, invitedAt: new Date().toISOString() } });
						await invitesQuery.refetch();
					}}
				>
					<PermissionGate resource="members" action="invite">
						<Button size="xs" leftSection={<IconUserPlus size="1em" />}>
							Invite
						</Button>
					</PermissionGate>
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
