import { type Factory, factory, Group, Loader, Select, Text, useProps } from "@mantine/core";
import { IconMail, IconShieldCheck, IconShieldOff, IconUserMinus, IconX } from "@tabler/icons-react";
import type { ActionAccess } from "mantine-blocks";
import {
	accessTo,
	emptyValue,
	Locked,
	RecordTable,
	type RecordTableProps,
	RelativeTime,
	type RowAction,
	UserChip,
	useAsyncAction,
} from "mantine-blocks";
import { type ReactNode, useOptimistic } from "react";
import type { MemberStatus, Role, WorkspaceInvite, WorkspaceMember } from "../../shared/members";
import { visibleFrom } from "../../shared/visibleFrom";

export type MemberAction = "roleChange" | "resendInvite" | "revokeInvite" | "resetTwoStep" | "remove";

export type MembersTableProps = Omit<
	RecordTableProps<WorkspaceMember>,
	"columns" | "records" | "rowActions" | "errorMessage" | "idAccessor" | "renderDetails" | "detailsTitle"
> & {
	members: WorkspaceMember[];
	/** Listed after the members, as invited */
	invites?: WorkspaceInvite[];
	roles: Role[];
	/** Their own row can't change its role or be removed */
	currentUserId?: WorkspaceMember["id"];
	/** Changes a role from its row. It may be async: the row shows the new role until it settles, and the error if it throws. */
	onRoleChange?: (member: WorkspaceMember, role: string) => unknown;
	/** Adds a menu item to invites, which may be async */
	onResendInvite?: (invite: WorkspaceInvite) => unknown;
	/** Adds a menu item to invites, which asks first and may be async */
	onRevokeInvite?: (invite: WorkspaceInvite) => unknown;
	/** Adds a menu item to members with two-step on, which asks first and may be async */
	onResetTwoStep?: (member: WorkspaceMember) => unknown;
	/** Adds a menu item to other members, which asks first and may be async */
	onRemove?: (member: WorkspaceMember) => unknown;
	/** Whether the user may take the actions it has handlers for, for all of them or each action and member or invite */
	access?: ActionAccess | ((action: MemberAction, subject: WorkspaceMember | WorkspaceInvite) => ActionAccess);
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
	youLabel?: string;
	/** @default "On" */
	twoStepOnLabel?: string;
	/** @default "Off" */
	twoStepOffLabel?: string;
	/** Accessible name of a row's role @default (name) => `Role of ${name}` */
	roleSelectLabel?: (name: string) => string;
	/** Why the user's own role can't change @default "Someone else has to change your role" */
	ownRoleReason?: ReactNode;
	/** @default (name) => `Resend the invite of ${name}` */
	resendInviteLabel?: (name: string) => string;
	/** @default (name) => `Revoke the invite of ${name}` */
	revokeInviteLabel?: (name: string) => string;
	/** @default "The link in the email stops working. You can invite them again later." */
	revokeInviteConsequence?: ReactNode;
	/** @default (name) => `Reset two-step of ${name}` */
	resetTwoStepLabel?: (name: string) => string;
	/** @default "They set it up again the next time they sign in." */
	resetTwoStepConsequence?: ReactNode;
	/** @default (name) => `Remove ${name} from the workspace` */
	removeLabel?: (name: string) => string;
	/** @default (name) => `${name} loses access straight away.` */
	removeConsequence?: (name: string) => ReactNode;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
};

type MemberRow =
	| (WorkspaceMember & { invite?: undefined })
	| (Omit<WorkspaceMember, "status"> & { status: "invited"; invite: WorkspaceInvite });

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
	resendInviteLabel: (name: string) => `Resend the invite of ${name}`,
	revokeInviteLabel: (name: string) => `Revoke the invite of ${name}`,
	revokeInviteConsequence: "The link in the email stops working. You can invite them again later.",
	resetTwoStepLabel: (name: string) => `Reset two-step of ${name}`,
	resetTwoStepConsequence: "They set it up again the next time they sign in.",
	removeLabel: (name: string) => `Remove ${name} from the workspace`,
	removeConsequence: (name: string) => `${name} loses access straight away.`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<MembersTableProps>;

interface RoleCellProps {
	member: WorkspaceMember;
	roles: Role[];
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
			comboboxProps={{ width: "max-content" }}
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

const noInvites: WorkspaceInvite[] = [];

export const MembersTable = factory<MembersTableFactory>((_props) => {
	"use memo";

	const {
		members,
		invites = noInvites,
		roles,
		currentUserId,
		onRoleChange,
		onResendInvite,
		onRevokeInvite,
		onResetTwoStep,
		onRemove,
		access,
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

	const rows: MemberRow[] = [
		...members,
		...invites.map(
			(invite): MemberRow => ({
				id: `invite:${invite.id}`,
				user: { name: invite.email, email: invite.email },
				role: invite.role,
				status: "invited",
				invite,
			}),
		),
	];

	const roleOf = (member: MemberRow) => roles.find((role) => role.value === member.role);
	const own = (member: MemberRow) => !member.invite && currentUserId !== undefined && member.id === currentUserId;

	const allow = (action: MemberAction, subject: WorkspaceMember | WorkspaceInvite, entry: RowAction) => {
		const { allowed, disabledReason } = accessTo(access, action, subject);

		return allowed && { ...entry, disabledReason };
	};

	const actionsOf = (member: MemberRow): (RowAction | false | undefined)[] => {
		if (own(member)) return [];

		const name = member.user.name;
		const { invite } = member;

		if (invite)
			return [
				onResendInvite &&
					allow("resendInvite", invite, {
						label: resendInviteLabel(name),
						icon: <IconMail size="1em" aria-hidden />,
						run: () => onResendInvite(invite),
					}),
				onRevokeInvite &&
					allow("revokeInvite", invite, {
						label: revokeInviteLabel(name),
						icon: <IconX size="1em" aria-hidden />,
						tone: "danger",
						confirm: revokeInviteConsequence,
						run: () => onRevokeInvite(invite),
					}),
			];

		if (roleOf(member)?.disabledReason) return [];

		return [
			member.twoStep &&
				onResetTwoStep &&
				allow("resetTwoStep", member, {
					label: resetTwoStepLabel(name),
					icon: <IconShieldOff size="1em" aria-hidden />,
					confirm: resetTwoStepConsequence,
					run: () => onResetTwoStep(member),
				}),
			onRemove &&
				allow("remove", member, {
					label: removeLabel(name),
					icon: <IconUserMinus size="1em" aria-hidden />,
					tone: "danger",
					confirm: removeConsequence(name),
					run: () => onRemove(member),
				}),
		];
	};

	const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }));
	const withTwoStep = members.some((member) => member.twoStep !== undefined);
	const sortable = others.onSortStatusChange !== undefined;
	const withLastActive = members.some((member) => member.lastActiveAt !== undefined);

	return (
		<RecordTable<MemberRow>
			records={rows}
			errorMessage={errorMessage}
			{...(others as object)}
			rowActions={actionsOf}
			columns={[
				{
					accessor: "user",
					title: memberLabel,
					sortable,
					render: (member) => (
						<Group gap="xs" wrap="nowrap" align="baseline">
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
					sortable,
					visibleMediaQuery: visibleFrom("xs"),
					render: (member) => {
						const role = roleOf(member);
						const label = role?.label ?? member.role;

						if (role?.disabledReason) return <Locked label={role.label} reason={role.disabledReason} />;
						if (own(member)) return <Locked label={label} reason={ownRoleReason} />;
						if (!onRoleChange || member.invite) return label;

						const { allowed, disabledReason } = accessTo(access, "roleChange", member);

						if (!allowed) return label;
						if (disabledReason) return <Locked label={label} reason={disabledReason} />;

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
				{ accessor: "status", title: statusLabel, type: "enum", options: statusOptions, statusNamespace, sortable },
				{
					accessor: "twoStep",
					title: twoStepLabel,
					hidden: !withTwoStep,
					visibleMediaQuery: visibleFrom("sm"),
					render: (member) =>
						member.invite || member.twoStep === undefined ? (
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
					sortable,
					hidden: !withLastActive,
					visibleMediaQuery: visibleFrom("sm"),
					render: (member) => <RelativeTime value={member.lastActiveAt} size="sm" />,
				},
			]}
		/>
	);
});

MembersTable.displayName = "mantine-saas-kit/MembersTable";
