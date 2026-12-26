import { type Factory, Group, genericFactory, Loader, Stack, Text, useProps } from "@mantine/core";
import {
	IconMail,
	IconShieldCheck,
	IconShieldOff,
	IconUserCheck,
	IconUserMinus,
	IconUserPause,
	IconX,
} from "@tabler/icons-react";
import type { ActionAccess } from "mantine-blocks";
import {
	accessTo,
	emptyValue,
	Locked,
	RecordTable,
	type RecordTableColumn,
	RelativeTime,
	type RowAction,
	UserChip,
	useAsyncAction,
} from "mantine-blocks";
import { type ReactNode, type Ref, useOptimistic } from "react";
import { gatedAction } from "../../shared/access";
import type { MemberStatus, Role, WorkspaceInvite, WorkspaceMember } from "../../shared/members";
import { RowSelect } from "../../shared/RowSelect";
import { SearchInput, useListSearch } from "../../shared/search";
import { saasStatuses } from "../../shared/statuses";
import type { TableBlockProps } from "../../shared/tableProps";

export type MemberAction =
	| "roleChange"
	| "resendInvite"
	| "revokeInvite"
	| "resetMfa"
	| "suspend"
	| "reactivate"
	| "remove";

export type MembersTableProps<
	Member extends WorkspaceMember = WorkspaceMember,
	Invite extends WorkspaceInvite = WorkspaceInvite,
> = Omit<TableBlockProps<Member>, "renderDetails" | "detailsTitle" | "inlineRowActions" | "onSuspend"> & {
	/** Your own records work, with their own types of `id` and `role`, which the callbacks get back */
	members: Member[];
	/** Listed before the members, as invited */
	invites?: Invite[];
	roles: Role[];
	/** Their own row can't change its role or be removed */
	currentUserId?: Member["id"];
	/** Changes a role from its row. It may be async: the row shows the new role until it settles, and the error if it throws. */
	onRoleChange?: (member: Member, role: string) => unknown;
	/** Adds a menu item to invites, which may be async */
	onResendInvite?: (invite: Invite) => unknown;
	/** Adds a menu item to invites, which asks first and may be async */
	onRevokeInvite?: (invite: Invite) => unknown;
	/** Adds a menu item to members with two-factor on, which asks first and may be async */
	onResetMfa?: (member: Member) => unknown;
	/** Adds a menu item to active members, which asks first and may be async */
	onSuspend?: (member: Member) => unknown;
	/** Adds a menu item to suspended members, which may be async */
	onReactivate?: (member: Member) => unknown;
	/** Adds a menu item to other members, which asks first and may be async */
	onRemove?: (member: Member) => unknown;
	/** How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions. @default 1 */
	inlineRowActions?: number;
	/** Whether the user may take the actions it has handlers for, for all of them or each action and member or invite */
	access?: ActionAccess | ((action: MemberAction, subject: Member | Invite) => ActionAccess);
	/** Adds a search box over the rows, by name and email @default true from 8 members and invites */
	searchable?: boolean;
	/** @default "Search members" */
	searchPlaceholder?: string;
	/** Shown when the search matches no one @default "No member matches" */
	nothingFoundLabel?: string;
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
	/** @default "Two-factor" */
	mfaLabel?: string;
	/** @default "Last active" */
	lastActiveLabel?: string;
	/** After the user's own name @default "You" */
	youLabel?: string;
	/** @default "On" */
	mfaOnLabel?: string;
	/** @default "Off" */
	mfaOffLabel?: string;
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
	/** @default (name) => `Reset two-factor of ${name}` */
	resetMfaLabel?: (name: string) => string;
	/** @default "They set it up again the next time they sign in." */
	resetMfaConsequence?: ReactNode;
	/** @default (name) => `Suspend ${name}` */
	suspendLabel?: (name: string) => string;
	/** @default (name) => `${name} loses access until someone reactivates them.` */
	suspendConsequence?: (name: string) => ReactNode;
	/** @default (name) => `Reactivate ${name}` */
	reactivateLabel?: (name: string) => string;
	/** @default (name) => `Remove ${name} from the workspace` */
	removeLabel?: (name: string) => string;
	/** @default (name) => `${name} loses access straight away.` */
	removeConsequence?: (name: string) => ReactNode;
};

interface MemberRow<Member, Invite> extends Omit<WorkspaceMember, "status"> {
	status: MemberStatus;
	member?: Member;
	invite?: Invite;
}

export type MembersTableFactory = Factory<{
	props: MembersTableProps;
	ref: HTMLTableElement;
	signature: <Member extends WorkspaceMember = WorkspaceMember, Invite extends WorkspaceInvite = WorkspaceInvite>(
		props: MembersTableProps<Member, Invite> & { ref?: Ref<HTMLTableElement> },
	) => React.JSX.Element;
}>;

const defaultProps = {
	inlineRowActions: 1,
	searchPlaceholder: "Search members",
	nothingFoundLabel: "No member matches",
	statusNamespace: "member",
	statusLabels: { active: "Active", invited: "Invited", suspended: "Suspended" },
	memberLabel: "Member",
	roleLabel: "Role",
	statusLabel: "Status",
	mfaLabel: "Two-factor",
	lastActiveLabel: "Last active",
	youLabel: "You",
	mfaOnLabel: "On",
	mfaOffLabel: "Off",
	roleSelectLabel: (name: string) => `Role of ${name}`,
	ownRoleReason: "Someone else has to change your role",
	resendInviteLabel: (name: string) => `Resend the invite of ${name}`,
	revokeInviteLabel: (name: string) => `Revoke the invite of ${name}`,
	revokeInviteConsequence: "The link in the email stops working. You can invite them again later.",
	resetMfaLabel: (name: string) => `Reset two-factor of ${name}`,
	resetMfaConsequence: "They set it up again the next time they sign in.",
	suspendLabel: (name: string) => `Suspend ${name}`,
	suspendConsequence: (name: string) => `${name} loses access until someone reactivates them.`,
	reactivateLabel: (name: string) => `Reactivate ${name}`,
	removeLabel: (name: string) => `Remove ${name} from the workspace`,
	removeConsequence: (name: string) => `${name} loses access straight away.`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<MembersTableProps>;

interface RoleCellProps {
	value: string;
	roles: Role[];
	label: string;
	errorMessage: ReactNode;
	onChange: (role: string) => unknown;
}

function RoleCell({ value, roles, label, errorMessage, onChange }: RoleCellProps) {
	const [role, setRole] = useOptimistic(value);

	const { pending, failure, run } = useAsyncAction(errorMessage);

	const data = roles.filter((candidate) => !candidate.disabledReason);

	return (
		<RowSelect
			data={data}
			value={role}
			aria-label={label}
			readOnly={pending}
			rightSection={pending ? <Loader size="1em" /> : undefined}
			error={failure}
			onChange={(picked) =>
				picked &&
				run(async () => {
					setRole(picked);
					await onChange(picked);
				})
			}
		/>
	);
}

const noInvites: never[] = [];

export const MembersTable = genericFactory<MembersTableFactory>(
	<Member extends WorkspaceMember, Invite extends WorkspaceInvite>(_props: MembersTableProps<Member, Invite>) => {
		"use memo";

		type Row = MemberRow<Member, Invite>;

		const {
			members,
			invites = noInvites,
			roles,
			currentUserId,
			onRoleChange,
			onResendInvite,
			onRevokeInvite,
			onResetMfa,
			onSuspend,
			onReactivate,
			onRemove,
			access,
			statusNamespace,
			statusLabels,
			memberLabel,
			roleLabel,
			statusLabel,
			mfaLabel,
			lastActiveLabel,
			youLabel,
			mfaOnLabel,
			mfaOffLabel,
			roleSelectLabel,
			ownRoleReason,
			resendInviteLabel,
			revokeInviteLabel,
			revokeInviteConsequence,
			resetMfaLabel,
			resetMfaConsequence,
			suspendLabel,
			suspendConsequence,
			reactivateLabel,
			removeLabel,
			removeConsequence,
			searchable,
			searchPlaceholder,
			nothingFoundLabel,
			errorMessage,
			extraColumns = [],
			rowActions,
			...others
		} = useProps("MembersTable", defaultProps, _props);

		const rows: Row[] = [
			...invites.map(
				(invite): Row => ({
					id: `invite:${invite.id}`,
					user: { name: invite.email, email: invite.email },
					role: invite.role,
					status: "invited",
					invite,
				}),
			),
			...members.map((member): Row => ({ ...member, status: member.status ?? "active", member })),
		];

		const search = useListSearch(rows, (row) => `${row.user.name} ${row.user.email ?? ""}`, searchable);

		const roleOf = (row: Row) => roles.find((role) => role.value === row.role);
		const own = (row: Row) => !row.invite && currentUserId !== undefined && row.id === currentUserId;

		const actionsOf = (row: Row): (RowAction | false | null | undefined)[] => {
			const { invite, member } = row;
			const extra = (member && rowActions?.(member)) ?? [];

			if (own(row)) {
				return extra;
			}

			const name = row.user.name;

			if (invite) {
				return [
					onResendInvite &&
						gatedAction(access, "resendInvite", invite, {
							label: resendInviteLabel(name),
							icon: <IconMail size="1em" aria-hidden />,
							run: () => onResendInvite(invite),
						}),
					onRevokeInvite &&
						gatedAction(access, "revokeInvite", invite, {
							label: revokeInviteLabel(name),
							icon: <IconX size="1em" aria-hidden />,
							tone: "danger",
							confirm: revokeInviteConsequence,
							run: () => onRevokeInvite(invite),
						}),
				];
			}

			if (!member || roleOf(row)?.disabledReason) {
				return extra;
			}

			return [
				row.mfa &&
					onResetMfa &&
					gatedAction(access, "resetMfa", member, {
						label: resetMfaLabel(name),
						icon: <IconShieldOff size="1em" aria-hidden />,
						confirm: resetMfaConsequence,
						run: () => onResetMfa(member),
					}),
				row.status === "active" &&
					onSuspend &&
					gatedAction(access, "suspend", member, {
						label: suspendLabel(name),
						icon: <IconUserPause size="1em" aria-hidden />,
						confirm: suspendConsequence(name),
						run: () => onSuspend(member),
					}),
				row.status === "suspended" &&
					onReactivate &&
					gatedAction(access, "reactivate", member, {
						label: reactivateLabel(name),
						icon: <IconUserCheck size="1em" aria-hidden />,
						run: () => onReactivate(member),
					}),
				onRemove &&
					gatedAction(access, "remove", member, {
						label: removeLabel(name),
						icon: <IconUserMinus size="1em" aria-hidden />,
						tone: "danger",
						confirm: removeConsequence(name),
						run: () => onRemove(member),
					}),
				...extra,
			];
		};

		const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
			value,
			label,
			color: saasStatuses.member[value as keyof typeof saasStatuses.member],
		}));
		const withMfa = members.some((member) => member.mfa !== undefined);
		const sortable = others.onSortStatusChange !== undefined;
		const withLastActive = members.some((member) => member.lastActiveAt !== undefined);

		const table = (
			<RecordTable<Row>
				records={search.matches}
				errorMessage={errorMessage}
				{...(others as object)}
				{...(search.searching && { noRecordsText: nothingFoundLabel })}
				rowActions={actionsOf}
				columns={[
					{
						accessor: "user",
						title: memberLabel,
						sortable,
						render: (row) => (
							<Group gap="xs" wrap="nowrap" align="flex-start">
								<UserChip user={row.user} withEmail={row.user.email !== row.user.name} />
								{/* The chip's baseline is its avatar's, so "You" takes the name's line height instead */}
								{own(row) && (
									<Text size="detail" c="dimmed" flex="none" lh="calc(var(--mantine-font-size-sm) * 1.35)">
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
						visibleFrom: "xs",
						render: (row) => {
							const role = roleOf(row);
							const label = role?.label ?? row.role;

							if (role?.disabledReason) {
								return <Locked label={role.label} reason={role.disabledReason} />;
							}

							if (own(row)) {
								return <Locked label={label} reason={ownRoleReason} />;
							}

							const { member } = row;

							if (!onRoleChange || !member) {
								return label;
							}

							const { allowed, disabledReason } = accessTo(access, "roleChange", member);

							if (!allowed) {
								return label;
							}

							if (disabledReason) {
								return <Locked label={label} reason={disabledReason} />;
							}

							return (
								<RoleCell
									value={member.role}
									roles={roles}
									label={roleSelectLabel(row.user.name)}
									errorMessage={errorMessage}
									onChange={(role) => onRoleChange(member, role)}
								/>
							);
						},
					},
					{
						accessor: "status",
						title: statusLabel,
						type: "enum",
						options: statusOptions,
						statusNamespace,
						sortable,
						visibleFrom: "xs",
					},
					{
						accessor: "mfa",
						title: mfaLabel,
						hidden: !withMfa,
						visibleFrom: "xs",
						render: (row) =>
							row.invite || row.mfa === undefined ? (
								emptyValue
							) : (
								<Group gap="xs" wrap="nowrap" c={row.mfa ? "success" : "warning"}>
									{row.mfa ? <IconShieldCheck size="1em" aria-hidden /> : <IconShieldOff size="1em" aria-hidden />}
									<Text inherit>{row.mfa ? mfaOnLabel : mfaOffLabel}</Text>
								</Group>
							),
					},
					{
						accessor: "lastActiveAt",
						title: lastActiveLabel,
						sortable,
						hidden: !withLastActive,
						visibleFrom: "xs",
						render: (row) => <RelativeTime value={row.lastActiveAt} />,
					},
					...extraColumns.map(
						({ render, ...column }) =>
							({
								...column,
								...(render && {
									render: (row: Row, index: number) => (row.member ? render(row.member, index) : null),
								}),
							}) as RecordTableColumn<Row>,
					),
				]}
			/>
		);

		if (!search.searchable) {
			return table;
		}

		return (
			<Stack gap="sm">
				<SearchInput value={search.query} onChange={search.setQuery} placeholder={searchPlaceholder} />
				{table}
			</Stack>
		);
	},
);

MembersTable.displayName = "mantine-saas-kit/MembersTable";
