import { Button, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import {
	IconBell,
	IconBuilding,
	IconCode,
	IconCreditCard,
	IconKey,
	IconNetwork,
	IconPlus,
	IconShare,
	IconShieldLock,
	IconUser,
	IconUserShield,
	IconUsers,
	IconWebhook,
} from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
	AsyncState,
	CodeSnippetTabs,
	ConfirmAction,
	type FieldDefinition,
	OnboardingChecklist,
	PageHeader,
	Panel,
	PictureInput,
	RunAttempts,
	RunsTable,
	SchemaForm,
	SettingsLayout,
	useAsyncAction,
} from "mantine-blocks";
import {
	ApiKeysTable,
	AppearanceSettings,
	BillingOverview,
	CancelSubscription,
	ChangePlan,
	ConnectedAccounts,
	CreateApiKey,
	CreateWebhook,
	DomainVerification,
	GroupRoleMapping,
	InviteMembers,
	InvoicesTable,
	IpAllowlist,
	MembersTable,
	MfaSetup,
	NotificationPreferences,
	PasskeysList,
	PermissionMatrix,
	PersonalDataSection,
	type PlanChangePreview,
	type PricingPlan,
	ReauthModal,
	RecoveryCodes,
	RegionalSettings,
	RoleEditor,
	SeatsInput,
	SessionsList,
	ShareDialog,
	SsoSetup,
	UpgradeGate,
	UsageMeter,
	WebhookDeliveries,
	WebhooksTable,
} from "mantine-saas-kit";
import { useState } from "react";
import { Route, Routes, useLocation } from "react-router";
import {
	api,
	cancellationReasons,
	eventTypes,
	limitsOf,
	notificationChannels,
	notificationTypes,
	permissions,
	plans,
	priceOf,
	type SharingSettings,
	scopes,
	seatPriceOf,
} from "./api";
import { providers } from "./auth";
import { base } from "./base";

const intervals = [
	{ value: "month", label: "Monthly" },
	{ value: "year", label: "Yearly" },
];

const invoiceStatuses = { paid: "Paid", due: "Due", overdue: "Overdue" };
const subscriptionStatuses = { trialing: "Trial", active: "Active", past_due: "Past due", canceled: "Canceled" };

function useRefetch() {
	const queryClient = useQueryClient();

	return (...keys: string[]) => Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
}

function Usage() {
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const usage = useQuery({ queryKey: ["usage"], queryFn: api.billing.usage });

	return (
		<AsyncState query={usage} loading={subscription.isPending}>
			{usage.data && subscription.data && (
				<SimpleGrid cols={{ base: 1, sm: 2 }}>
					<UsageMeter label="Seats" used={usage.data.seats} limit={subscription.data.seats} />
					<UsageMeter
						label="Events this month"
						description="Counts again on the 1st"
						used={usage.data.events}
						limit={limitsOf(subscription.data.plan).events}
						compact
					/>
				</SimpleGrid>
			)}
		</AsyncState>
	);
}

const shareLevels = [
	{ value: "owner", label: "Owner", disabledReason: "The owner always has access" },
	{ value: "view", label: "Can view" },
	{ value: "edit", label: "Can edit" },
];

export function OverviewPage() {
	const runs = useQuery({ queryKey: ["runs"], queryFn: api.jobs.runs });
	const access = useQuery({ queryKey: ["report-access"], queryFn: api.reports.access });
	const members = useQuery({ queryKey: ["members"], queryFn: api.members.list });
	const invites = useQuery({ queryKey: ["invites"], queryFn: api.members.invites });
	const domains = useQuery({ queryKey: ["domains"], queryFn: api.access.domains });
	const keys = useQuery({ queryKey: ["api-keys"], queryFn: api.developers.apiKeys });
	const sso = useQuery({ queryKey: ["sso"], queryFn: api.access.sso });
	const dismissed = useQuery({ queryKey: ["checklist"], queryFn: api.workspaces.checklistDismissed });
	const refetch = useRefetch();

	return (
		<Stack p="lg" gap="lg">
			<PageHeader
				title="Overview"
				description="How the workspace is used this month"
				actions={[{ id: "invite", label: "Invite members", href: `${base}/settings/members` }]}
			>
				<ShareDialog
					title="Share the overview"
					people={access.data?.people ?? []}
					levels={shareLevels}
					candidates={members.data}
					onInvite={async ({ users, level }) => {
						await api.reports.share(users, level);
						await refetch("report-access");
					}}
					onLevelChange={async (person, level) => {
						await api.reports.setLevel(person.id, level);
						await refetch("report-access");
					}}
					generalAccess={access.data?.generalAccess}
					onGeneralAccessChange={async (value) => {
						await api.reports.setGeneralAccess(value);
						await refetch("report-access");
					}}
					link="https://app.northwind.dev/overview"
				>
					<Button variant="default" leftSection={<IconShare size={16} />}>
						Share
					</Button>
				</ShareDialog>
			</PageHeader>
			{dismissed.data === false && (
				<OnboardingChecklist
					title="Set up your workspace"
					steps={[
						{
							id: "invite",
							label: "Invite your team",
							description: "Reports are better shared.",
							done: (members.data?.length ?? 0) + (invites.data?.length ?? 0) > 1,
							href: `${base}/settings/members`,
						},
						{
							id: "domain",
							label: "Verify your domain",
							description: "So colleagues join on their own, and for single sign-on.",
							done: domains.data?.some((domain) => domain.status === "verified"),
							href: `${base}/settings/sso`,
						},
						{
							id: "key",
							label: "Create an API key",
							done: (keys.data?.length ?? 0) > 0,
							href: `${base}/settings/api-keys`,
						},
						{
							id: "sso",
							label: "Set up single sign-on",
							description: "On the Business plan.",
							done: sso.data != null,
							href: `${base}/settings/sso`,
						},
					]}
					onDismiss={async () => {
						await api.workspaces.dismissChecklist();
						await refetch("checklist");
					}}
				/>
			)}
			<Panel title="Usage">
				<Usage />
			</Panel>
			<Panel title="Latest jobs" bodyPadding={0}>
				<AsyncState query={runs}>
					<RunsTable runs={runs.data?.slice(0, 3) ?? []} />
				</AsyncState>
			</Panel>
		</Stack>
	);
}

export function JobsPage() {
	const runs = useQuery({ queryKey: ["runs"], queryFn: api.jobs.runs });
	const refetch = useRefetch();

	return (
		<Stack p="lg" gap="lg">
			<PageHeader title="Jobs" description="Reports and exports, as they run" />
			<AsyncState query={runs}>
				<RunsTable
					runs={runs.data ?? []}
					renderDetails={(run) => <Attempts runId={run.id} />}
					onRetry={async (run) => {
						await api.jobs.retry(run.id);
						await refetch("runs");
					}}
					onCancel={async (run) => {
						await api.jobs.cancel(run.id);
						await refetch("runs");
					}}
				/>
			</AsyncState>
		</Stack>
	);
}

function Attempts({ runId }: { runId: string | number }) {
	const attempts = useQuery({ queryKey: ["attempts", runId], queryFn: () => api.jobs.attempts(runId) });

	return (
		<AsyncState query={attempts} empty={attempts.data?.length === 0} emptyTitle="Waiting for its first try">
			<RunAttempts attempts={attempts.data ?? []} />
		</AsyncState>
	);
}

function MembersPage() {
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const roles = useQuery({ queryKey: ["roles"], queryFn: api.roles.list });
	const members = useQuery({ queryKey: ["members"], queryFn: api.members.list });
	const invites = useQuery({ queryKey: ["invites"], queryFn: api.members.invites });
	const session = useQuery({ queryKey: ["session"], queryFn: api.auth.session });
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="Members" description="Who's in the workspace, and what they can do">
				<InviteMembers
					roles={roles.data ?? []}
					defaultRole="member"
					members={members.data ?? []}
					invites={invites.data}
					seatLimit={subscription.data?.seats}
					onSubmit={async (invite) => {
						await api.members.invite(invite);
						await refetch("invites");
					}}
				>
					<Button leftSection={<IconPlus size={16} />}>Invite members</Button>
				</InviteMembers>
			</PageHeader>
			<AsyncState query={members}>
				<MembersTable
					members={members.data ?? []}
					invites={invites.data}
					roles={roles.data ?? []}
					currentUserId={session.data?.id}
					onRoleChange={async (member, role) => {
						await api.members.changeRole(member.id, role);
						await refetch("members");
					}}
					onRemove={async (member) => {
						await api.members.remove(member.id);
						await refetch("members");
					}}
					onResetMfa={async (member) => {
						await api.members.resetMfa(member.id);
						await refetch("members");
					}}
					onRevokeInvite={async (invite) => {
						await api.members.revokeInvite(invite.id);
						await refetch("invites");
					}}
					onResendInvite={(invite) => api.members.resendInvite(invite.id)}
				/>
			</AsyncState>
		</Stack>
	);
}

function previewChange(
	current: { plan: string; interval: string; renewsAt: Date },
	chosen: PricingPlan,
	interval = current.interval,
): PlanChangePreview {
	const from = priceOf(current.plan, current.interval);
	const to = priceOf(chosen.id, interval);
	const credit = -Math.round((from * 12) / 30);
	const charge = Math.round((to * 12) / 30);
	const kept = Math.max(0, -(credit + charge));

	return {
		from: {
			name: plans.find((plan) => plan.id === current.plan)?.name ?? current.plan,
			price: { amount: from, interval: current.interval },
		},
		to: { name: chosen.name, price: { amount: to, interval } },
		lines: [
			{ label: "Unused time on your current plan", amount: credit },
			{ label: `${chosen.name} for the rest of this period`, amount: charge },
			...(kept > 0 ? [{ label: "Kept as credit for your next invoices", amount: kept }] : []),
		],
		dueToday: Math.max(0, credit + charge),
		nextRenewal: { amount: to, renewsAt: current.renewsAt },
	};
}

function tooSmall(plan: string, usage: { seats: number; events: number } | undefined) {
	const limits = limitsOf(plan);

	if (!usage) {
		return undefined;
	}

	if (limits.seats !== null && usage.seats > limits.seats) {
		return `Allows ${limits.seats} seats, and ${usage.seats} are in use`;
	}

	if (usage.events > limits.events) {
		return "Allows fewer events than you sent this month";
	}

	return undefined;
}

function BillingPage() {
	const [changing, setChanging] = useState(false);

	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const paymentMethod = useQuery({ queryKey: ["payment-method"], queryFn: api.billing.paymentMethod });
	const invoices = useQuery({ queryKey: ["invoices"], queryFn: api.billing.invoices });
	const usage = useQuery({ queryKey: ["usage"], queryFn: api.billing.usage });
	const refetch = useRefetch();
	const current = subscription.data;
	const plan = current && plans.find((candidate) => candidate.id === current.plan);

	return (
		<Stack gap="lg">
			<PageHeader title="Billing" description="Your plan, payment method and invoices" />
			<AsyncState query={subscription}>
				{current && plan && (
					<BillingOverview
						plan={plan.name}
						status={current.status}
						statusLabels={subscriptionStatuses}
						price={{ amount: priceOf(plan.id, current.interval), interval: current.interval }}
						renewsAt={current.renewsAt}
						nextInvoice={{
							amount: priceOf(plan.id, current.interval) + current.seats * seatPriceOf(plan.id, current.interval),
							dueAt: current.renewsAt,
						}}
						paymentMethod={paymentMethod.data}
						onChangePlan={() => setChanging(true)}
						onUpdatePayment={async () => {
							await api.billing.updatePaymentMethod();
							await refetch("payment-method");
						}}
					>
						<Usage />
					</BillingOverview>
				)}
			</AsyncState>
			{subscription.data && (
				<Seats
					key={subscription.data.seats}
					plan={subscription.data.plan}
					interval={subscription.data.interval}
					defaultSeats={subscription.data.seats}
				/>
			)}
			{current && (
				<ChangePlan
					opened={changing}
					onClose={() => setChanging(false)}
					plans={plans.map((plan) => ({ ...plan, disabledReason: tooSmall(plan.id, usage.data) }))}
					intervals={intervals}
					currentPlan={current.plan}
					currentInterval={current.interval}
					currency="EUR"
					preview={(chosen, interval) => previewChange(current, chosen, interval)}
					onConfirm={async (chosen, interval) => {
						await api.billing.changePlan(chosen.id, interval ?? current.interval);
						await refetch("subscription");
					}}
				/>
			)}
			<Panel title="Invoices" bodyPadding={0}>
				<AsyncState query={invoices}>
					<InvoicesTable
						invoices={invoices.data ?? []}
						statusLabels={invoiceStatuses}
						onDownload={api.billing.invoiceFile}
					/>
				</AsyncState>
			</Panel>
			{current && plan && current.status !== "canceled" && (
				<Group>
					<CancelSubscription
						reasons={cancellationReasons}
						endsAt={current.renewsAt}
						offer={({ reason }) =>
							reason === "price" && current.interval === "month"
								? {
										description: "Paying yearly costs 20% less, for the same plan.",
										acceptLabel: "Switch to yearly billing",
										onAccept: async () => {
											await api.billing.changePlan(plan.id, "year");
											await refetch("subscription");
										},
									}
								: null
						}
						onCancel={async (details) => {
							await api.billing.cancel(details);
							await refetch("subscription");
						}}
					>
						<Button variant="light" color="danger">
							Cancel subscription
						</Button>
					</CancelSubscription>
				</Group>
			)}
		</Stack>
	);
}

function Seats({ plan, interval, defaultSeats }: { plan: string; interval: string; defaultSeats: number }) {
	const [seats, setSeats] = useState<number | string>(defaultSeats);

	const usage = useQuery({ queryKey: ["usage"], queryFn: api.billing.usage });
	const refetch = useRefetch();
	const { pending, failure, run } = useAsyncAction("That didn't work. Try again.");

	return (
		<Panel
			title="Seats"
			description="The seats you pay for, up to your plan's limit"
			actions={
				<Button
					loading={pending}
					disabled={Number(seats) === defaultSeats}
					onClick={() =>
						run(async () => {
							await api.billing.setSeats(Number(seats));
							await refetch("subscription");
						})
					}
				>
					Save
				</Button>
			}
		>
			<SeatsInput
				value={seats}
				onChange={setSeats}
				used={usage.data?.seats}
				max={limitsOf(plan).seats ?? undefined}
				pricePerSeat={seatPriceOf(plan, interval)}
				interval={interval}
				error={failure}
				maw={320}
			/>
		</Panel>
	);
}

function RolesPage() {
	const roles = useQuery({ queryKey: ["roles"], queryFn: api.roles.list });
	const grants = useQuery({ queryKey: ["grants"], queryFn: api.roles.grants });
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const refetch = useRefetch();
	const allowed = subscription.data?.plan === "business";

	return (
		<Stack gap="lg">
			<PageHeader title="Roles" description="What each role can do in the workspace">
				{allowed && (
					<RoleEditor
						mode="create"
						permissions={permissions}
						existingNames={roles.data?.map((role) => role.label)}
						onSubmit={async (role) => {
							await api.roles.create(role);
							await refetch("roles", "grants");
						}}
					>
						<Button leftSection={<IconPlus size={16} />}>New role</Button>
					</RoleEditor>
				)}
			</PageHeader>
			<AsyncState query={grants} loading={roles.isPending || subscription.isPending}>
				<UpgradeGate allowed={allowed} plan="Business" upgradeHref={`${base}/settings/billing`} withPreview>
					{roles.data && grants.data && (
						<PermissionMatrix
							roles={roles.data.map((role) =>
								role.value === "owner" ? { ...role, disabledReason: "The owner can do everything" } : role,
							)}
							permissions={permissions}
							value={grants.data}
							onChange={async (value) => {
								await api.roles.setGrants(value);
								await refetch("grants");
							}}
						/>
					)}
				</UpgradeGate>
			</AsyncState>
		</Stack>
	);
}

const workspaceFields: FieldDefinition[] = [{ name: "name", label: "Name", type: "text", required: true }];

const sharingFields: FieldDefinition[] = [
	{
		name: "sharers",
		label: "Who can share",
		type: "enum",
		required: true,
		options: [
			{ value: "members", label: "Every member" },
			{ value: "admins", label: "Admins only" },
		],
	},
	{
		name: "publicLinks",
		label: "Public links",
		type: "boolean",
		description: "Anyone on the internet with the link can open a record shared this way.",
	},
	{
		name: "defaultAccess",
		label: "Access to new records",
		type: "enum",
		required: true,
		description: "Who can open a new record until someone shares it further.",
		options: [
			{ value: "restricted", label: "Only the people it's shared with" },
			{ value: "workspace", label: "Everyone in the workspace" },
			{ value: "link", label: "Anyone with the link" },
		],
	},
];

function GeneralPage() {
	const current = useQuery({ queryKey: ["workspace"], queryFn: api.workspaces.current });
	const workspaces = useQuery({ queryKey: ["workspaces"], queryFn: api.workspaces.list });
	const sharing = useQuery({ queryKey: ["sharing"], queryFn: api.access.sharing });
	const refetch = useRefetch();
	const workspace = workspaces.data?.find((candidate) => candidate.id === current.data);

	return (
		<Stack gap="lg">
			<PageHeader title="General" description="The workspace's name, and how its records are shared" />
			<AsyncState query={workspaces} loading={current.isPending}>
				{workspace && (
					<Panel title="Workspace">
						<SchemaForm
							key={workspace.id}
							fields={workspaceFields}
							defaultValues={{ name: workspace.name }}
							onSubmit={async ({ name }) => {
								await api.workspaces.rename(String(name));
								await refetch("workspaces");
							}}
						/>
					</Panel>
				)}
			</AsyncState>
			<Panel title="Sharing">
				<AsyncState query={sharing}>
					<SchemaForm
						fields={sharingFields}
						defaultValues={sharing.data}
						onSubmit={async (values) => {
							await api.access.saveSharing(values as unknown as SharingSettings);
							await refetch("sharing");
						}}
					/>
				</AsyncState>
			</Panel>
		</Stack>
	);
}

function SsoPage() {
	const domains = useQuery({ queryKey: ["domains"], queryFn: api.access.domains });
	const sso = useQuery({ queryKey: ["sso"], queryFn: api.access.sso });
	const groups = useQuery({ queryKey: ["groups"], queryFn: api.access.groups });
	const mappings = useQuery({ queryKey: ["group-mappings"], queryFn: api.access.groupMappings });
	const roles = useQuery({ queryKey: ["roles"], queryFn: api.roles.list });
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const refetch = useRefetch();
	const verified = domains.data?.filter((entry) => entry.status === "verified").map((entry) => entry.domain) ?? [];

	return (
		<Stack gap="lg">
			<PageHeader
				title="Single sign-on"
				description="Your company's domains, and signing in through your identity provider"
			/>
			<Panel title="Domains">
				<AsyncState query={domains}>
					<DomainVerification
						domains={domains.data ?? []}
						onAdd={async (domain) => {
							await api.access.addDomain(domain);
							await refetch("domains");
						}}
						onVerify={async (domain) => {
							await api.access.verifyDomain(domain.domain);
							await refetch("domains");
						}}
						onRemove={async (domain) => {
							await api.access.removeDomain(domain.domain);
							await refetch("domains");
						}}
					/>
				</AsyncState>
			</Panel>
			<Panel title="Identity provider">
				<AsyncState query={sso} loading={subscription.isPending}>
					<UpgradeGate
						allowed={subscription.data?.plan === "business"}
						plan="Business"
						upgradeHref={`${base}/settings/billing`}
						withPreview
					>
						<SsoSetup
							serviceProvider={{
								entityId: "https://app.northwind.dev/sso/ws_42",
								acsUrl: "https://app.northwind.dev/sso/ws_42/acs",
								redirectUri: "https://app.northwind.dev/sso/ws_42/callback",
							}}
							defaultValues={sso.data ?? undefined}
							domains={verified}
							onSubmit={async (config) => {
								await api.access.saveSso(config);
								await refetch("sso");
							}}
							onTest={() => api.access.testSso()}
						/>
					</UpgradeGate>
				</AsyncState>
			</Panel>
			{subscription.data?.plan === "business" && (
				<Panel title="Groups" description="The role each of your identity provider's groups gives its people">
					<AsyncState query={mappings} loading={groups.isPending || roles.isPending}>
						<GroupRoleMapping
							groups={groups.data ?? []}
							roles={roles.data ?? []}
							value={mappings.data}
							onChange={async (value) => {
								await api.access.saveGroupMappings(value);
								await refetch("group-mappings");
							}}
						/>
					</AsyncState>
				</Panel>
			)}
		</Stack>
	);
}

function NetworkPage() {
	const allowlist = useQuery({ queryKey: ["allowlist"], queryFn: api.network.allowlist });
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="Network" description="Where sign-ins and API calls may come from" />
			<Panel title="IP allowlist">
				<AsyncState query={allowlist}>
					{allowlist.data && (
						<IpAllowlist
							withBorder={false}
							entries={allowlist.data.entries}
							currentIp={allowlist.data.currentIp}
							enforced={allowlist.data.enforced}
							onAdd={async (entry) => {
								await api.network.add(entry);
								await refetch("allowlist");
							}}
							onRemove={async (entry) => {
								await api.network.remove(entry.value);
								await refetch("allowlist");
							}}
							onEnforcedChange={async (enforced) => {
								await api.network.setEnforced(enforced);
								await refetch("allowlist");
							}}
						/>
					)}
				</AsyncState>
			</Panel>
		</Stack>
	);
}

const locales = [
	{ value: "en-GB", label: "English (UK)" },
	{ value: "en-US", label: "English (US)" },
	{ value: "fr-FR", label: "Français" },
];

const profileFields: FieldDefinition[] = [
	{ name: "name", label: "Name", type: "text", required: true },
	{
		name: "email",
		label: "Email",
		type: "email",
		required: true,
		description: "Your @northwind.dev address, where we send sign-in links.",
	},
];

function ProfilePage() {
	const profile = useQuery({ queryKey: ["profile"], queryFn: api.account.profile });
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="Profile" description="How the people in your workspaces see you" />
			<AsyncState query={profile}>
				{profile.data && (
					<Panel title="Profile">
						<Stack gap="lg">
							<PictureInput
								src={profile.data.avatar}
								name={profile.data.name}
								cropShape="circle"
								onChange={async (file) => {
									await api.account.setAvatar(file);
									await refetch("profile");
								}}
							/>
							<SchemaForm
								fields={profileFields}
								defaultValues={profile.data}
								onSubmit={async ({ name, email }) => {
									await api.account.updateProfile({ name: String(name), email: String(email) });
									await refetch("profile", "session");
								}}
							/>
						</Stack>
					</Panel>
				)}
			</AsyncState>
			<Panel title="Language and region">
				<RegionalSettings locales={locales} onChange={api.account.savePreferences} />
			</Panel>
			<Panel title="Appearance">
				<AppearanceSettings onChange={api.account.savePreferences} />
			</Panel>
			{profile.data && (
				<Panel title="Your data">
					<PersonalDataSection
						email={profile.data.email}
						onExport={api.account.requestExport}
						onDelete={api.account.delete}
					/>
				</Panel>
			)}
		</Stack>
	);
}

function NotificationsPage() {
	const preferences = useQuery({ queryKey: ["notifications"], queryFn: api.account.notifications });
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="Notifications" description="What Northwind tells you about, and where" />
			<AsyncState query={preferences}>
				{preferences.data && (
					<NotificationPreferences
						channels={notificationChannels}
						types={notificationTypes}
						value={preferences.data}
						onChange={async (value) => {
							await api.account.setNotifications(value);
							await refetch("notifications");
						}}
					/>
				)}
			</AsyncState>
		</Stack>
	);
}

function SecurityPage() {
	const [showingCodes, setShowingCodes] = useState(false);

	const session = useQuery({ queryKey: ["session"], queryFn: api.auth.session });
	const mfa = useQuery({ queryKey: ["mfa"], queryFn: api.security.mfa });
	const sessions = useQuery({ queryKey: ["sessions"], queryFn: api.security.sessions });
	const passkeys = useQuery({ queryKey: ["passkeys"], queryFn: api.security.passkeys });
	const accounts = useQuery({ queryKey: ["linked-accounts"], queryFn: api.security.linkedAccounts });
	const setup = useQuery({
		queryKey: ["mfa-setup"],
		queryFn: api.security.setup,
		enabled: mfa.data?.enabled === false,
	});
	const refetch = useRefetch();
	const codes = useQuery({
		queryKey: ["recovery-codes"],
		queryFn: api.security.recoveryCodes,
		enabled: !!mfa.data?.enabled && showingCodes,
	});

	return (
		<Stack gap="lg">
			<PageHeader title="Security" description="How you sign in, and the devices signed in" />
			<Panel
				title="Two-factor authentication"
				actions={
					mfa.data?.enabled ? (
						<ConfirmAction
							label="Turn off two-factor authentication"
							consequence="Signing in will only ask for your password."
							tone="danger"
							onConfirm={async () => {
								await api.security.disable();
								await refetch("mfa");
							}}
						>
							<Button variant="light" color="danger">
								Turn off
							</Button>
						</ConfirmAction>
					) : (
						setup.data && (
							<MfaSetup
								uri={setup.data.uri}
								secret={setup.data.secret}
								onVerify={async (code) => {
									await api.security.enable(code);
									await refetch("mfa", "recovery-codes");
								}}
							>
								<Button>Set up</Button>
							</MfaSetup>
						)
					)
				}
			>
				<AsyncState query={mfa}>
					{mfa.data?.enabled ? (
						<Stack gap="md" align="flex-start">
							<Text size="sm" c="dimmed">
								On. Signing in also asks for a code from your authenticator app.
							</Text>
							{showingCodes ? (
								<AsyncState query={codes}>
									{codes.data && (
										<RecoveryCodes
											codes={codes.data}
											fileName="northwind-recovery-codes.txt"
											onRegenerate={async () => {
												await api.security.regenerate();
												await refetch("recovery-codes");
											}}
										/>
									)}
								</AsyncState>
							) : (
								<ReauthModal
									email={session.data?.email}
									methods={["password", "code"]}
									onSubmit={(values) => api.auth.reauth(values)}
									onConfirmed={() => setShowingCodes(true)}
								>
									<Button variant="default">Show recovery codes</Button>
								</ReauthModal>
							)}
						</Stack>
					) : (
						<Text size="sm" c="dimmed">
							Off. Signing in only asks for your password.
						</Text>
					)}
				</AsyncState>
			</Panel>
			<Panel title="Passkeys">
				<AsyncState query={passkeys}>
					<PasskeysList
						withBorder={false}
						passkeys={passkeys.data ?? []}
						onAdd={async () => {
							await api.security.addPasskey();
							await refetch("passkeys");
						}}
						onRename={async (passkey, name) => {
							await api.security.renamePasskey(passkey.id, name);
							await refetch("passkeys");
						}}
						onRemove={async (passkey) => {
							await api.security.removePasskey(passkey.id);
							await refetch("passkeys");
						}}
					/>
				</AsyncState>
			</Panel>
			<Panel title="Connected accounts">
				<AsyncState query={accounts}>
					<ConnectedAccounts
						withBorder={false}
						providers={providers}
						accounts={accounts.data ?? []}
						onConnect={async (provider) => {
							await api.security.link(provider);
							await refetch("linked-accounts");
						}}
						onDisconnect={async (account) => {
							await api.security.unlink(account.provider);
							await refetch("linked-accounts");
						}}
					/>
				</AsyncState>
			</Panel>
			<Panel title="Signed-in devices">
				<AsyncState query={sessions}>
					<SessionsList
						withBorder={false}
						sessions={sessions.data ?? []}
						onRevoke={async (session) => {
							await api.security.revoke(session.id);
							await refetch("sessions");
						}}
						onRevokeOthers={async () => {
							await api.security.revokeOthers();
							await refetch("sessions");
						}}
					/>
				</AsyncState>
			</Panel>
		</Stack>
	);
}

const eventSnippets = [
	{
		value: "curl",
		label: "cURL",
		language: "bash",
		code: `curl https://api.northwind.dev/v1/events \\
  -H "Authorization: Bearer $NORTHWIND_KEY" \\
  -d '{ "name": "report.viewed", "user": "usr_42" }'`,
	},
	{
		value: "node",
		label: "Node.js",
		language: "js",
		code: `await fetch("https://api.northwind.dev/v1/events", {
  method: "POST",
  headers: { Authorization: \`Bearer \${process.env.NORTHWIND_KEY}\` },
  body: JSON.stringify({ name: "report.viewed", user: "usr_42" }),
});`,
	},
	{
		value: "python",
		label: "Python",
		language: "python",
		code: `requests.post(
    "https://api.northwind.dev/v1/events",
    headers={"Authorization": f"Bearer {os.environ['NORTHWIND_KEY']}"},
    json={"name": "report.viewed", "user": "usr_42"},
)`,
	},
];

function ApiKeysPage() {
	const keys = useQuery({ queryKey: ["api-keys"], queryFn: api.developers.apiKeys });
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="API keys" description="Keys that send events and read reports">
				<CreateApiKey
					scopes={scopes}
					existingNames={keys.data?.map((key) => key.name)}
					onCreate={async (draft) => {
						const created = await api.developers.createKey(draft);

						await refetch("api-keys");

						return created;
					}}
				>
					<Button leftSection={<IconPlus size={16} />}>Create a key</Button>
				</CreateApiKey>
			</PageHeader>
			<AsyncState query={keys}>
				<ApiKeysTable
					keys={keys.data ?? []}
					scopes={scopes}
					onRevoke={async (key) => {
						await api.developers.revokeKey(key.id);
						await refetch("api-keys");
					}}
				/>
			</AsyncState>
			<Panel title="Send an event">
				<CodeSnippetTabs snippets={eventSnippets} />
			</Panel>
		</Stack>
	);
}

function WebhooksPage() {
	const webhooks = useQuery({ queryKey: ["webhooks"], queryFn: api.developers.webhooks });
	const deliveries = useQuery({ queryKey: ["deliveries"], queryFn: api.developers.deliveries });
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="Webhooks" description="Where Northwind posts its events">
				<CreateWebhook
					eventTypes={eventTypes}
					onCreate={async (draft) => {
						const created = await api.developers.createWebhook(draft);

						await refetch("webhooks");

						return created;
					}}
				>
					<Button leftSection={<IconPlus size={16} />}>Add an endpoint</Button>
				</CreateWebhook>
			</PageHeader>
			<AsyncState query={webhooks}>
				<WebhooksTable
					endpoints={webhooks.data ?? []}
					onToggle={async (endpoint, enabled) => {
						await api.developers.toggleWebhook(endpoint.id, enabled);
						await refetch("webhooks");
					}}
					onRemove={async (endpoint) => {
						await api.developers.removeWebhook(endpoint.id);
						await refetch("webhooks");
					}}
				/>
			</AsyncState>
			<Panel title="Recent deliveries">
				<AsyncState query={deliveries}>
					<WebhookDeliveries
						deliveries={deliveries.data ?? []}
						withBorder={false}
						onReplay={async (delivery) => {
							await api.developers.replay(delivery);
							await refetch("deliveries");
						}}
					/>
				</AsyncState>
			</Panel>
		</Stack>
	);
}

const settingsSections = [
	{
		label: "Workspace",
		items: [
			{ label: "General", href: `${base}/settings/general`, icon: <IconBuilding size={18} /> },
			{ label: "Members", href: `${base}/settings/members`, icon: <IconUsers size={18} /> },
			{ label: "Roles", href: `${base}/settings/roles`, icon: <IconUserShield size={18} /> },
			{ label: "Single sign-on", href: `${base}/settings/sso`, icon: <IconKey size={18} /> },
			{ label: "Network", href: `${base}/settings/network`, icon: <IconNetwork size={18} /> },
			{ label: "Billing", href: `${base}/settings/billing`, icon: <IconCreditCard size={18} /> },
		],
	},
	{
		label: "Account",
		items: [
			{ label: "Profile", href: `${base}/settings/profile`, icon: <IconUser size={18} /> },
			{ label: "Security", href: `${base}/settings/security`, icon: <IconShieldLock size={18} /> },
			{ label: "Notifications", href: `${base}/settings/notifications`, icon: <IconBell size={18} /> },
		],
	},
	{
		label: "Developers",
		items: [
			{ label: "API keys", href: `${base}/settings/api-keys`, icon: <IconCode size={18} /> },
			{ label: "Webhooks", href: `${base}/settings/webhooks`, icon: <IconWebhook size={18} /> },
		],
	},
];

export function SettingsPages() {
	const { pathname } = useLocation();

	return (
		<SettingsLayout sections={settingsSections} currentPath={pathname} backHref={`${base}/settings`} p="lg">
			<Routes>
				<Route path="general" element={<GeneralPage />} />
				<Route path="members" element={<MembersPage />} />
				<Route path="roles" element={<RolesPage />} />
				<Route path="sso" element={<SsoPage />} />
				<Route path="network" element={<NetworkPage />} />
				<Route path="billing" element={<BillingPage />} />
				<Route path="profile" element={<ProfilePage />} />
				<Route path="security" element={<SecurityPage />} />
				<Route path="notifications" element={<NotificationsPage />} />
				<Route path="api-keys" element={<ApiKeysPage />} />
				<Route path="webhooks" element={<WebhooksPage />} />
			</Routes>
		</SettingsLayout>
	);
}
