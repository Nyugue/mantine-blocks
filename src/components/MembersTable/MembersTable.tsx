import { type Factory, factory, Group, Loader, Select, Text, useProps } from "@mantine/core";
import { IconMail, IconShieldCheck, IconShieldOff, IconUserMinus, IconX } from "@tabler/icons-react";
import type { DataTableProps } from "mantine-datatable";
import { type ReactNode, useOptimistic } from "react";
import { emptyValue } from "../../core/format";
import { useAsyncAction } from "../../shared/asyncAction";
import { Locked } from "../../shared/Locked";
import type { MemberRole, MemberStatus, WorkspaceMember } from "../../shared/members";
import { RecordTable, type RowAction } from "../RecordTable/RecordTable";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import { UserChip } from "../UserChip/UserChip";

export interface MembersTableProps
	extends Pick<
		DataTableProps<WorkspaceMember>,
		"withTableBorder" | "borderRadius" | "striped" | "highlightOnHover" | "fetching" | "minHeight" | "noRecordsText"
	> {
	members: WorkspaceMember[];
	roles: MemberRole[];
	/** Their own row can't change its role or be removed */
	currentUserId?: WorkspaceMember["id"];
	/** Changes a role from its row. It may be async: the row shows the new role until it settles, and the error if it throws. */
	onRoleChange?: (member: WorkspaceMember, role: string) => unknown;
	/** Adds a menu item to invited members, which may be async */
	onResendInvite?: (member: WorkspaceMember) => unknown;
	/** Adds a menu item to invited members, which asks first and may be async */
	onRevokeInvite?: (member: WorkspaceMember) => unknown;
	/** Adds a menu item to members with two-step on, which asks first and may be async */
	onResetTwoStep?: (member: WorkspaceMember) => unknown;
	/** Adds a menu item to other members, which asks first and may be async */
	onRemove?: (member: WorkspaceMember) => unknown;
	/** Colours come from `BlocksProvider`'s `statuses` under this name @default "member" */
	statusNamespace?: string;
	/** @default { active: "Active", invited: "Invited", suspended: "Suspended" } */
	statusLabels?: Record<MemberStatus, string>;
	/** @default "Member" */
	memberLabel?: string;
	/** @default "Role" */
	roleLabel?: string;
	/** @default "Status" */
	statusLabel?: string;
	/** @default "Two-step" */
	twoStepLabel?: string;
	/** @default "Last active" */
	lastActiveLabel?: string;
	/** After the user's own name @default "You" */
	youLabel?: ReactNode;
	/** @default "On" */
	twoStepOnLabel?: ReactNode;
	/** @default "Off" */
	twoStepOffLabel?: ReactNode;
	/** Accessible name of a row's role @default (name) => `Role of ${name}` */
	roleSelectLabel?: (name: string) => string;
	/** Why the user's own role can't change @default "Someone else has to change your role" */
	ownRoleReason?: ReactNode;
	/** @default "Resend invite" */
	resendInviteLabel?: string;
	/** @default "Revoke invite" */
	revokeInviteLabel?: string;
	/** @default "The link in the email stops working. You can invite them again later." */
	revokeInviteConsequence?: ReactNode;
	/** @default "Reset two-step" */
	resetTwoStepLabel?: string;
	/** @default "They set it up again the next time they sign in." */
	resetTwoStepConsequence?: ReactNode;
	/** @default "Remove from workspace" */
	removeLabel?: string;
	/** @default (name) => `${name} loses access straight away.` */
	removeConsequence?: (name: string) => ReactNode;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type MembersTableFactory = Factory<{
	props: MembersTableProps;
	ref: HTMLTableElement;
}>;

const defaultProps = {
	statusNamespace: "member",
	statusLabels: { active: "Active", invited: "Invited", suspended: "Suspended" },
	memberLabel: "Member",
	roleLabel: "Role",
	statusLabel: "Status",
	twoStepLabel: "Two-step",
	lastActiveLabel: "Last active",
	youLabel: "You",
	twoStepOnLabel: "On",
	twoStepOffLabel: "Off",
	roleSelectLabel: (name: string) => `Role of ${name}`,
	ownRoleReason: "Someone else has to change your role",
	resendInviteLabel: "Resend invite",
	revokeInviteLabel: "Revoke invite",
	revokeInviteConsequence: "The link in the email stops working. You can invite them again later.",
	resetTwoStepLabel: "Reset two-step",
	resetTwoStepConsequence: "They set it up again the next time they sign in.",
	removeLabel: "Remove from workspace",
	removeConsequence: (name: string) => `${name} loses access straight away.`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<MembersTableProps>;

interface RoleCellProps {
	member: WorkspaceMember;
	roles: MemberRole[];
	label: string;
	errorMessage: ReactNode;
	onChange: (member: WorkspaceMember, role: string) => unknown;
}

function RoleCell({ member, roles, label, errorMessage, onChange }: RoleCellProps) {
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const [role, setRole] = useOptimistic(member.role);

	return (
		<Select
			size="xs"
			data={roles.filter((candidate) => !candidate.disabledReason)}
			value={role}
			allowDeselect={false}
			aria-label={label}
			readOnly={pending}
			rightSection={pending ? <Loader size="xs" /> : undefined}
			error={failure}
			onChange={(value) =>
				value &&
				run(async () => {
					setRole(value);
					await onChange(member, value);
				})
			}
		/>
	);
}

export const MembersTable = factory<MembersTableFactory>((_props) => {
	"use memo";

	const {
		members,
		roles,
		currentUserId,
		onRoleChange,
		onResendInvite,
		onRevokeInvite,
		onResetTwoStep,
		onRemove,
		statusNamespace,
		statusLabels,
		memberLabel,
		roleLabel,
		statusLabel,
		twoStepLabel,
		lastActiveLabel,
		youLabel,
		twoStepOnLabel,
		twoStepOffLabel,
		roleSelectLabel,
		ownRoleReason,
		resendInviteLabel,
		revokeInviteLabel,
		revokeInviteConsequence,
		resetTwoStepLabel,
		resetTwoStepConsequence,
		removeLabel,
		removeConsequence,
		errorMessage,
		...others
	} = useProps("MembersTable", defaultProps, _props);

	const roleOf = (member: WorkspaceMember) => roles.find((role) => role.value === member.role);
	const own = (member: WorkspaceMember) => currentUserId !== undefined && member.id === currentUserId;

	const actionsOf = (member: WorkspaceMember): (RowAction | false | undefined)[] => {
		if (own(member) || roleOf(member)?.disabledReason) return [];

		const invited = member.status === "invited";

		return [
			invited &&
				onResendInvite && {
					label: resendInviteLabel,
					icon: <IconMail size="1em" aria-hidden />,
					run: () => onResendInvite(member),
				},
			invited &&
				onRevokeInvite && {
					label: revokeInviteLabel,
					icon: <IconX size="1em" aria-hidden />,
					tone: "danger",
					confirm: revokeInviteConsequence,
					run: () => onRevokeInvite(member),
				},
			!invited &&
				member.twoStep &&
				onResetTwoStep && {
					label: resetTwoStepLabel,
					icon: <IconShieldOff size="1em" aria-hidden />,
					confirm: resetTwoStepConsequence,
					run: () => onResetTwoStep(member),
				},
			!invited &&
				onRemove && {
					label: removeLabel,
					icon: <IconUserMinus size="1em" aria-hidden />,
					tone: "danger",
					confirm: removeConsequence(member.user.name),
					run: () => onRemove(member),
				},
		];
	};

	const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }));
	const withTwoStep = members.some((member) => member.twoStep !== undefined);
	const withLastActive = members.some((member) => member.lastActiveAt !== undefined);

	return (
		<RecordTable<WorkspaceMember>
			records={members}
			errorMessage={errorMessage}
			{...(others as object)}
			rowActions={actionsOf}
			columns={[
				{
					accessor: "user",
					title: memberLabel,
					render: (member) => (
						<Group gap="xs" wrap="nowrap">
							<UserChip user={member.user} withEmail={member.user.email !== member.user.name} />
							{own(member) && (
								<Text size="xs" c="dimmed">
									{youLabel}
								</Text>
							)}
						</Group>
					),
				},
				{
					accessor: "role",
					title: roleLabel,
					width: "12rem",
					render: (member) => {
						const role = roleOf(member);

						if (role?.disabledReason) return <Locked label={role.label} reason={role.disabledReason} />;
						if (own(member)) return <Locked label={role?.label ?? member.role} reason={ownRoleReason} />;
						if (!onRoleChange || member.status === "invited") return role?.label ?? member.role;

						return (
							<RoleCell
								member={member}
								roles={roles}
								label={roleSelectLabel(member.user.name)}
								errorMessage={errorMessage}
								onChange={onRoleChange}
							/>
						);
					},
				},
				{ accessor: "status", title: statusLabel, type: "enum", options: statusOptions, statusNamespace },
				{
					accessor: "twoStep",
					title: twoStepLabel,
					hidden: !withTwoStep,
					render: (member) =>
						member.status === "invited" || member.twoStep === undefined ? (
							emptyValue
						) : (
							<Group gap={4} wrap="nowrap" c={member.twoStep ? "success" : "warning"}>
								{member.twoStep ? <IconShieldCheck size="1em" aria-hidden /> : <IconShieldOff size="1em" aria-hidden />}
								<Text size="sm" inherit>
									{member.twoStep ? twoStepOnLabel : twoStepOffLabel}
								</Text>
							</Group>
						),
				},
				{
					accessor: "lastActiveAt",
					title: lastActiveLabel,
					hidden: !withLastActive,
					render: (member) => <RelativeTime value={member.lastActiveAt} size="sm" />,
				},
			]}
		/>
	);
});

MembersTable.displayName = "mantine-blocks/MembersTable";
