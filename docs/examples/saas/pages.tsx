import { Anchor, Button, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import {
	IconActivity,
	IconBell,
	IconBuilding,
	IconClick,
	IconCode,
	IconCreditCard,
	IconKey,
	IconNetwork,
	IconShieldLock,
	IconUser,
	IconUserPlus,
	IconUserShield,
	IconUsers,
	IconWebhook,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import {
	AsyncState,
	CodeSnippetTabs,
	ConfirmAction,
	MetricCard,
	MoneyText,
	NumberText,
	OnboardingChecklist,
	PageHeader,
	Panel,
	PictureInput,
	RunAttempts,
	RunsTable,
	SchemaForm,
	SettingsLayout,
	StatusBadge,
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
import { Link, Route, Routes, useLocation } from "react-router";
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

function Usage() {
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const usage = useQuery({ queryKey: ["usage"], queryFn: api.billing.usage });

	return (
		<AsyncState query={[usage, subscription]}>
			{usage.data && subscription.data && (
				<SimpleGrid cols={{ base: 1, sm: 2 }}>
					<UsageMeter label="Seats" used={usage.data.seats} limit={subscription.data.seats} warnAt={1} />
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

const headlines = [
	{ key: "signups", label: "Signups", icon: <IconUserPlus /> },
	{ key: "activeUsers", label: "Active users", icon: <IconActivity /> },
	{ key: "sessions", label: "Sessions", icon: <IconClick /> },
] as const;

function Headlines() {
	const numbers = useQuery({ queryKey: ["headlines"], queryFn: api.analytics.headlines });

	return (
		<SimpleGrid cols={{ base: 1, sm: 3 }}>
			{headlines.map(({ key, label, icon }) => (
				<MetricCard
					key={key}
					label={label}
					icon={icon}
					data={numbers.data?.[key].value}
					previous={numbers.data?.[key].previous}
					deltaLabel="vs last month"
					loading={numbers.isPending}
					error={numbers.error}
					onRetry={() => numbers.refetch()}
				/>
			))}
		</SimpleGrid>
	);
}

export function OverviewPage() {
	const runs = useQuery({ queryKey: ["runs"], queryFn: api.jobs.runs });
	const access = useQuery({ queryKey: ["report-access"], queryFn: api.reports.access });
	const members = useQuery({ queryKey: ["members"], queryFn: api.members.list });
	const invites = useQuery({ queryKey: ["invites"], queryFn: api.members.invites });
	const domains = useQuery({ queryKey: ["domains"], queryFn: api.access.domains });
	const keys = useQuery({ queryKey: ["api-keys"], queryFn: api.developers.apiKeys });
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const sso = useQuery({
		queryKey: ["sso"],
		queryFn: api.access.sso,
		enabled: subscription.data?.plan === "business",
	});
	const dismissed = useQuery({ queryKey: ["checklist"], queryFn: api.workspaces.checklistDismissed });

	return (
		<Stack gap="lg">
			<PageHeader
				title="Overview"
				description="How the workspace is used this month"
				actions={[{ id: "invite", label: "Invite members", href: `${base}/settings/members` }]}
			>
				<ShareDialog
					title="Share the overview"
					people={access.data?.people ?? []}
					levels={[
						{ value: "owner", label: "Owner", disabledReason: "The owner always has access" },
						{ value: "view", label: "Can view" },
						{ value: "edit", label: "Can edit" },
					]}
					candidates={members.data}
					onInvite={async ({ users, level }) => {
						await api.reports.share(users, level);
					}}
					onLevelChange={async (person, level) => {
						await api.reports.setLevel(person.id, level);
					}}
					generalAccess={access.data?.generalAccess}
					onGeneralAccessChange={async (value) => {
						await api.reports.setGeneralAccess(value);
					}}
					link="https://app.northwind.dev/overview"
				/>
			</PageHeader>
			<Headlines />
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
						...(subscription.data?.plan === "business"
							? [{ id: "sso", label: "Set up single sign-on", done: sso.data != null, href: `${base}/settings/sso` }]
							: []),
					]}
					onDismiss={async () => {
						await api.workspaces.dismissChecklist();
					}}
				/>
			)}
			<Panel title="Usage">
				<Usage />
			</Panel>
			<Panel
				title="Latest jobs"
				bodyPadding={0}
				actions={
					<Anchor size="sm" renderRoot={(props) => <Link {...props} to={`${base}/jobs`} />}>
						View all
					</Anchor>
				}
			>
				<AsyncState query={runs}>
					<RunsTable
						runs={runs.data?.slice(0, 3) ?? []}
						renderDetails={(run) => <Attempts runId={run.id} />}
						onRetry={async (run) => {
							await api.jobs.retry(run.id);
						}}
						onCancel={async (run) => {
							await api.jobs.cancel(run.id);
						}}
					/>
				</AsyncState>
			</Panel>
		</Stack>
	);
}

export function JobsPage() {
	const runs = useQuery({ queryKey: ["runs"], queryFn: api.jobs.runs });

	return (
		<Stack gap="lg">
			<PageHeader title="Jobs" description="Reports and exports, as they run" />
			<AsyncState query={runs}>
				<RunsTable
					runs={runs.data ?? []}
					renderDetails={(run) => <Attempts runId={run.id} />}
					onRetry={async (run) => {
						await api.jobs.retry(run.id);
					}}
					onCancel={async (run) => {
						await api.jobs.cancel(run.id);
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
					}}
				/>
			</PageHeader>
			<AsyncState query={members}>
				<MembersTable
					members={members.data ?? []}
					invites={invites.data}
					roles={roles.data ?? []}
					currentUserId={session.data?.id}
					onRoleChange={async (member, role) => {
						await api.members.changeRole(member.id, role);
					}}
					onRemove={async (member) => {
						await api.members.remove(member.id);
					}}
					onSuspend={async (member) => {
						await api.members.suspend(member.id);
					}}
					onReactivate={async (member) => {
						await api.members.reactivate(member.id);
					}}
					onResetMfa={async (member) => {
						await api.members.resetMfa(member.id);
					}}
					onRevokeInvite={async (invite) => {
						await api.members.revokeInvite(invite.id);
					}}
					onResendInvite={(invite) => api.members.resendInvite(invite.id)}
				/>
			</AsyncState>
		</Stack>
	);
}

function previewChange(
	current: { plan: string; interval: string; renewsAt: Date; seats: number },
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
		nextRenewal: { amount: to + current.seats * seatPriceOf(chosen.id, interval), renewsAt: current.renewsAt },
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
						nextInvoice={{
							amount: priceOf(plan.id, current.interval) + current.seats * seatPriceOf(plan.id, current.interval),
							dueAt: current.renewsAt,
						}}
						paymentMethod={paymentMethod.data}
						onChangePlan={() => setChanging(true)}
						onUpdatePayment={async () => {
							await api.billing.updatePaymentMethod();
						}}
					>
						<Stack gap="lg">
							<Text size="sm" c="dimmed">
								{plan.name} <MoneyText value={priceOf(plan.id, current.interval)} /> +{" "}
								<NumberText value={current.seats} forms={{ one: "seat", other: "seats" }} /> ×{" "}
								<MoneyText value={seatPriceOf(plan.id, current.interval)} />
							</Text>
							<Usage />
						</Stack>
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
						continueLabel="Continue cancelling"
						offer={({ reason }) =>
							reason === "price" && current.interval === "month"
								? {
										description: "Paying yearly costs 20% less, for the same plan.",
										acceptLabel: "Switch to yearly billing",
										onAccept: async () => {
											await api.billing.changePlan(plan.id, "year");
										},
									}
								: null
						}
						onCancel={async (details) => {
							await api.billing.cancel(details);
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
				label={null}
				aria-label="Seats"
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

	const allowed = subscription.data?.plan === "business";

	return (
		<Stack gap="lg">
			<PageHeader title="Roles" description="What each role can do in the workspace" />
			<AsyncState query={[roles, grants, subscription]}>
				<PermissionMatrix
					roles={(roles.data ?? []).map((role) =>
						role.value === "owner" ? { ...role, disabledReason: "The owner can do everything" } : role,
					)}
					permissions={permissions}
					value={grants.data}
					readOnly={!allowed}
					onChange={async (value) => {
						await api.roles.setGrants(value);
					}}
				/>
				<UpgradeGate
					allowed={allowed}
					plan="Business"
					upgradeHref={`${base}/settings/billing`}
					description="Change what each role can do, and create roles of your own, such as Billing manager."
				>
					<RoleEditor
						mode="create"
						permissions={permissions}
						existingNames={roles.data?.map((role) => role.label)}
						onSubmit={async (role) => {
							await api.roles.create(role);
						}}
					/>
				</UpgradeGate>
			</AsyncState>
		</Stack>
	);
}

function GeneralPage() {
	const current = useQuery({ queryKey: ["workspace"], queryFn: api.workspaces.current });
	const workspaces = useQuery({ queryKey: ["workspaces"], queryFn: api.workspaces.list });
	const sharing = useQuery({ queryKey: ["sharing"], queryFn: api.access.sharing });

	return (
		<Stack gap="lg">
			<PageHeader title="General" description="The workspace's name, and how its records are shared" />
			<AsyncState query={[workspaces, current, sharing]}>
				{([all, id, shared]) => {
					const workspace = all.find((candidate) => candidate.id === id);

					return (
						workspace && (
							<SchemaForm
								key={workspace.id}
								fields={[
									{ name: "name", label: "Name", type: "text", required: true },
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
								]}
								sections={[
									{ title: "Workspace", fields: ["name"] },
									{ title: "Sharing", fields: ["sharers", "publicLinks", "defaultAccess"] },
								]}
								defaultValues={{ name: workspace.name, ...shared }}
								onSubmit={async ({ name, ...settings }) => {
									await Promise.all([
										api.workspaces.rename(String(name)),
										api.access.saveSharing(settings as SharingSettings),
									]);
								}}
							/>
						)
					);
				}}
			</AsyncState>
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

	const verified = domains.data?.filter(({ status }) => status === "verified").map(({ domain }) => domain) ?? [];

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
						}}
						onVerify={async (domain) => {
							await api.access.verifyDomain(domain.domain);
						}}
						onRemove={async (domain) => {
							await api.access.removeDomain(domain.domain);
						}}
					/>
				</AsyncState>
			</Panel>
			<Panel title="Identity provider">
				<AsyncState query={[sso, subscription]}>
					{([config, current]) => (
						<UpgradeGate
							allowed={current.plan === "business"}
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
								defaultValues={config ?? undefined}
								domains={verified}
								onSubmit={async (saved) => {
									await api.access.saveSso(saved);
								}}
								onTest={() => api.access.testSso()}
							/>
						</UpgradeGate>
					)}
				</AsyncState>
			</Panel>
			{subscription.data?.plan === "business" && (
				<Panel title="Groups" description="The role each of your identity provider's groups gives its people">
					<AsyncState query={[mappings, groups, roles]}>
						{([mapped, allGroups, allRoles]) => (
							<GroupRoleMapping
								groups={allGroups}
								roles={allRoles}
								value={mapped}
								onChange={async (value) => {
									await api.access.saveGroupMappings(value);
								}}
							/>
						)}
					</AsyncState>
				</Panel>
			)}
		</Stack>
	);
}

function NetworkPage() {
	const allowlist = useQuery({ queryKey: ["allowlist"], queryFn: api.network.allowlist });

	return (
		<Stack gap="lg">
			<PageHeader title="Network" description="Where sign-ins and API calls may come from" />
			<Panel title="IP allowlist">
				<AsyncState query={allowlist}>
					{(list) => (
						<IpAllowlist
							entries={list.entries}
							currentIp={list.currentIp}
							enforced={list.enforced}
							onAdd={async (entry) => {
								await api.network.add(entry);
							}}
							onRemove={async (entry) => {
								await api.network.remove(entry.value);
							}}
							onEnforcedChange={async (enforced) => {
								await api.network.setEnforced(enforced);
							}}
						/>
					)}
				</AsyncState>
			</Panel>
		</Stack>
	);
}

function ProfilePage() {
	const profile = useQuery({ queryKey: ["profile"], queryFn: api.account.profile });

	return (
		<Stack gap="lg">
			<PageHeader title="Profile" description="How the people in your workspaces see you" />
			<AsyncState query={profile}>
				{(me) => (
					<Panel title="Profile">
						<Stack gap="lg">
							<PictureInput
								src={me.avatar}
								name={me.name}
								cropShape="circle"
								onChange={async (file) => {
									await api.account.setAvatar(file);
								}}
							/>
							<SchemaForm
								fields={[
									{ name: "name", label: "Name", type: "text", required: true },
									{
										name: "email",
										label: "Email",
										type: "email",
										required: true,
										description: "Your @northwind.dev address, where we send sign-in links.",
									},
								]}
								defaultValues={me}
								onSubmit={async ({ name, email }) => {
									await api.account.updateProfile({ name: String(name), email: String(email) });
								}}
							/>
						</Stack>
					</Panel>
				)}
			</AsyncState>
			<Panel title="Language and region">
				<RegionalSettings locales={["en-GB", "en-US", "fr-FR"]} onChange={api.account.savePreferences} />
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

	return (
		<Stack gap="lg">
			<PageHeader title="Notifications" description="What Northwind tells you about, and where" />
			<AsyncState query={preferences}>
				{(chosen) => (
					<NotificationPreferences
						channels={notificationChannels}
						types={notificationTypes}
						value={chosen}
						onChange={async (value) => {
							await api.account.setNotifications(value);
						}}
					/>
				)}
			</AsyncState>
		</Stack>
	);
}

const mfaColors = { on: "success", off: "warning" };

function SecurityPage() {
	const [showingCodes, setShowingCodes] = useState(false);
	const [turningOff, setTurningOff] = useState(false);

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
						<>
							<ReauthModal
								email={session.data?.email}
								methods={["password", "code"]}
								onSubmit={(values) => api.auth.reauth(values)}
								onConfirmed={() => setTurningOff(true)}
							>
								<Button variant="default">Turn off</Button>
							</ReauthModal>
							<ConfirmAction
								opened={turningOff}
								onClose={() => setTurningOff(false)}
								label="Turn off two-factor authentication"
								consequence="Signing in will only ask for your password."
								tone="danger"
								onConfirm={async () => {
									await api.security.disable();
								}}
							/>
						</>
					) : (
						setup.data && (
							<MfaSetup
								uri={setup.data.uri}
								secret={setup.data.secret}
								onVerify={async (code) => {
									await api.security.enable(code);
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
							<Group gap="xs">
								<StatusBadge value="on" colors={mfaColors}>
									On
								</StatusBadge>
								<Text size="sm">Signing in also asks for a code from your authenticator app.</Text>
							</Group>
							{showingCodes ? (
								<AsyncState query={codes}>
									{(generated) => (
										<RecoveryCodes
											codes={generated}
											fileName="northwind-recovery-codes.txt"
											onRegenerate={async () => {
												await api.security.regenerate();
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
						<Group gap="xs">
							<StatusBadge value="off" colors={mfaColors}>
								Off
							</StatusBadge>
							<Text size="sm">Signing in only asks for your password.</Text>
						</Group>
					)}
				</AsyncState>
			</Panel>
			<Panel title="Passkeys">
				<AsyncState query={passkeys}>
					<PasskeysList
						passkeys={passkeys.data ?? []}
						onAdd={async () => {
							await api.security.addPasskey();
						}}
						onRename={async (passkey, name) => {
							await api.security.renamePasskey(passkey.id, name);
						}}
						onRemove={async (passkey) => {
							await api.security.removePasskey(passkey.id);
						}}
					/>
				</AsyncState>
			</Panel>
			<Panel title="Connected accounts">
				<AsyncState query={accounts}>
					<ConnectedAccounts
						providers={providers}
						accounts={accounts.data ?? []}
						onConnect={async (provider) => {
							await api.security.link(provider);
						}}
						onDisconnect={async (account) => {
							await api.security.unlink(account.provider);
						}}
					/>
				</AsyncState>
			</Panel>
			<Panel title="Signed-in devices">
				<AsyncState query={sessions}>
					<SessionsList
						sessions={sessions.data ?? []}
						onRevoke={async (session) => {
							await api.security.revoke(session.id);
						}}
						onRevokeOthers={async () => {
							await api.security.revokeOthers();
						}}
					/>
				</AsyncState>
			</Panel>
		</Stack>
	);
}

function ApiKeysPage() {
	const keys = useQuery({ queryKey: ["api-keys"], queryFn: api.developers.apiKeys });

	return (
		<Stack gap="lg">
			<PageHeader title="API keys" description="Keys that send events and read reports">
				<CreateApiKey
					scopes={scopes}
					existingNames={keys.data?.map((key) => key.name)}
					onCreate={async (draft) => {
						const created = await api.developers.createKey(draft);

						return created;
					}}
				/>
			</PageHeader>
			<AsyncState query={keys}>
				<ApiKeysTable
					keys={keys.data ?? []}
					scopes={scopes}
					onRevoke={async (key) => {
						await api.developers.revokeKey(key.id);
					}}
				/>
			</AsyncState>
			<Panel title="Send an event">
				<CodeSnippetTabs
					snippets={[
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
					]}
				/>
			</Panel>
		</Stack>
	);
}

function WebhooksPage() {
	const webhooks = useQuery({ queryKey: ["webhooks"], queryFn: api.developers.webhooks });
	const deliveries = useQuery({ queryKey: ["deliveries"], queryFn: api.developers.deliveries });

	return (
		<Stack gap="lg">
			<PageHeader title="Webhooks" description="Where Northwind posts its events">
				<CreateWebhook
					eventTypes={eventTypes}
					onCreate={async (draft) => {
						const created = await api.developers.createWebhook(draft);

						return created;
					}}
				/>
			</PageHeader>
			<AsyncState query={webhooks}>
				<WebhooksTable
					endpoints={webhooks.data ?? []}
					onToggle={async (endpoint, enabled) => {
						await api.developers.toggleWebhook(endpoint.id, enabled);
					}}
					onRemove={async (endpoint) => {
						await api.developers.removeWebhook(endpoint.id);
					}}
				/>
			</AsyncState>
			<Panel title="Recent deliveries">
				<AsyncState query={deliveries}>
					<WebhookDeliveries
						deliveries={deliveries.data ?? []}
						onReplay={async (delivery) => {
							await api.developers.replay(delivery);
						}}
					/>
				</AsyncState>
			</Panel>
		</Stack>
	);
}

export const settingsSections = [
	{
		label: "Workspace",
		items: [
			{ label: "General", href: `${base}/settings/general`, icon: <IconBuilding /> },
			{ label: "Members", href: `${base}/settings/members`, icon: <IconUsers /> },
			{ label: "Roles", href: `${base}/settings/roles`, icon: <IconUserShield /> },
			{ label: "Single sign-on", href: `${base}/settings/sso`, icon: <IconKey /> },
			{ label: "Network", href: `${base}/settings/network`, icon: <IconNetwork /> },
			{ label: "Billing", href: `${base}/settings/billing`, icon: <IconCreditCard /> },
		],
	},
	{
		label: "Account",
		items: [
			{ label: "Profile", href: `${base}/settings/profile`, icon: <IconUser /> },
			{ label: "Security", href: `${base}/settings/security`, icon: <IconShieldLock /> },
			{ label: "Notifications", href: `${base}/settings/notifications`, icon: <IconBell /> },
		],
	},
	{
		label: "Developers",
		items: [
			{ label: "API keys", href: `${base}/settings/api-keys`, icon: <IconCode /> },
			{ label: "Webhooks", href: `${base}/settings/webhooks`, icon: <IconWebhook /> },
		],
	},
];

export function SettingsPages() {
	const { pathname } = useLocation();

	return (
		<SettingsLayout sections={settingsSections} currentPath={pathname} backHref={`${base}/settings`} p="lg">
			<Routes>
				<Route index element={<GeneralPage />} />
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
