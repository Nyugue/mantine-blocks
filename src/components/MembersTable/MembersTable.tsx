import { ActionIcon, type Factory, factory, Group, Loader, Menu, Select, Text, useProps } from "@mantine/core";
import { IconDots, IconMail, IconShieldCheck, IconShieldOff, IconUserMinus, IconX } from "@tabler/icons-react";
import { DataTable, type DataTableProps } from "mantine-datatable";
import { type ReactNode, useOptimistic, useState } from "react";
import { emptyValue } from "../../core/format";
import { useAsyncAction } from "../../shared/asyncAction";
import { Locked } from "../../shared/Locked";
import type { MemberRole, MemberStatus, WorkspaceMember } from "../../shared/members";
import type { Tone } from "../../theme/createTheme";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import { StatusBadge } from "../StatusBadge/StatusBadge";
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
	/** Tones come from `BlocksProvider`'s `statuses` under this name @default "member" */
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
	/** Accessible name of a row's menu @default (name) => `Actions for ${name}` */
	actionsLabel?: (name: string) => string;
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
	actionsLabel: (name: string) => `Actions for ${name}`,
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

interface Confirmation {
	label: string;
	consequence: ReactNode;
	tone?: Tone;
	run: () => unknown;
}

interface RowAction {
	label: string;
	icon: ReactNode;
	tone?: Tone;
	/** Runs from the menu, which stays open and pending meanwhile */
	run?: () => unknown;
	/** Closes the menu first */
	open?: () => void;
}

function RowMenu({ label, actions, errorMessage }: { label: string; actions: RowAction[]; errorMessage: ReactNode }) {
	const [opened, setOpened] = useState(false);
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);
	const [running, setRunning] = useState<string | null>(null);

	return (
		<Menu
			position="bottom-end"
			opened={opened}
			onChange={(next) => {
				if (pending) return;
				setOpened(next);
				clearFailure();
			}}
		>
			<Menu.Target>
				<ActionIcon variant="subtle" color="neutral" aria-label={label}>
					<IconDots size="1em" aria-hidden />
				</ActionIcon>
			</Menu.Target>
			<Menu.Dropdown>
				{actions.map((action) => (
					<Menu.Item
						key={action.label}
						color={action.tone}
						leftSection={action.icon}
						rightSection={pending && running === action.label ? <Loader size="xs" /> : undefined}
						disabled={pending}
						closeMenuOnClick={false}
						onClick={() => {
							if (action.open) {
								setOpened(false);
								action.open();
								return;
							}

							setRunning(action.label);
							run(async () => {
								await action.run?.();
								setOpened(false);
							});
						}}
					>
						{action.label}
					</Menu.Item>
				))}
				{failure && (
					<Text size="xs" c="danger" px="sm" pb="xs" role="alert">
						{failure}
					</Text>
				)}
			</Menu.Dropdown>
		</Menu>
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
		actionsLabel,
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

	const [confirming, setConfirming] = useState<Confirmation | null>(null);
	const [confirmOpened, setConfirmOpened] = useState(false);

	const roleOf = (member: WorkspaceMember) => roles.find((role) => role.value === member.role);
	const own = (member: WorkspaceMember) => currentUserId !== undefined && member.id === currentUserId;

	const confirm = (confirmation: Confirmation) => {
		setConfirming(confirmation);
		setConfirmOpened(true);
	};

	const actionsOf = (member: WorkspaceMember): RowAction[] => {
		if (own(member) || roleOf(member)?.disabledReason) return [];

		const actions: RowAction[] = [];

		if (member.status === "invited") {
			if (onResendInvite)
				actions.push({ label: resendInviteLabel, icon: <IconMail size="1em" />, run: () => onResendInvite(member) });
			if (onRevokeInvite)
				actions.push({
					label: revokeInviteLabel,
					icon: <IconX size="1em" />,
					tone: "danger",
					open: () =>
						confirm({
							label: revokeInviteLabel,
							consequence: revokeInviteConsequence,
							tone: "danger",
							run: () => onRevokeInvite(member),
						}),
				});

			return actions;
		}

		if (member.twoStep && onResetTwoStep)
			actions.push({
				label: resetTwoStepLabel,
				icon: <IconShieldOff size="1em" />,
				open: () =>
					confirm({
						label: resetTwoStepLabel,
						consequence: resetTwoStepConsequence,
						run: () => onResetTwoStep(member),
					}),
			});
		if (onRemove)
			actions.push({
				label: removeLabel,
				icon: <IconUserMinus size="1em" />,
				tone: "danger",
				open: () =>
					confirm({
						label: removeLabel,
						consequence: removeConsequence(member.user.name),
						tone: "danger",
						run: () => onRemove(member),
					}),
			});

		return actions;
	};

	const withTwoStep = members.some((member) => member.twoStep !== undefined);
	const withLastActive = members.some((member) => member.lastActiveAt !== undefined);
	const withActions = members.some((member) => actionsOf(member).length > 0);

	return (
		<>
			<DataTable<WorkspaceMember>
				idAccessor="id"
				records={members}
				defaultColumnProps={{ noWrap: true }}
				{...(others as object)}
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
					{
						accessor: "status",
						title: statusLabel,
						render: (member) => (
							<StatusBadge namespace={statusNamespace} value={member.status}>
								{statusLabels[member.status]}
							</StatusBadge>
						),
					},
					{
						accessor: "twoStep",
						title: twoStepLabel,
						hidden: !withTwoStep,
						render: (member) =>
							member.status === "invited" || member.twoStep === undefined ? (
								emptyValue
							) : (
								<Group gap={4} wrap="nowrap" c={member.twoStep ? "success" : "warning"}>
									{member.twoStep ? (
										<IconShieldCheck size="1em" aria-hidden />
									) : (
										<IconShieldOff size="1em" aria-hidden />
									)}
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
					{
						accessor: "actions",
						title: "",
						textAlign: "right",
						hidden: !withActions,
						render: (member) => {
							const actions = actionsOf(member);

							return (
								actions.length > 0 && (
									<RowMenu label={actionsLabel(member.user.name)} actions={actions} errorMessage={errorMessage} />
								)
							);
						},
					},
				]}
			/>

			{confirming && (
				<ConfirmAction
					opened={confirmOpened}
					onClose={() => setConfirmOpened(false)}
					label={confirming.label}
					consequence={confirming.consequence}
					tone={confirming.tone}
					errorMessage={errorMessage}
					onConfirm={async () => {
						await confirming.run();
					}}
				/>
			)}
		</>
	);
});

MembersTable.displayName = "mantine-blocks/MembersTable";
