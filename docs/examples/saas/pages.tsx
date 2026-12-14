import { Button, Group, Modal, Paper, SimpleGrid, Stack, Text } from "@mantine/core";
import {
	IconBell,
	IconCode,
	IconCreditCard,
	IconPlus,
	IconShieldLock,
	IconUserShield,
	IconUsers,
	IconWebhook,
} from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AsyncState, ConfirmAction, PageHeader, Panel, SettingsLayout, useAsyncAction } from "mantine-blocks";
import {
	ApiKeysTable,
	BillingOverview,
	CancelSubscriptionFlow,
	CreateApiKey,
	CreateWebhook,
	InviteMembers,
	InvoicesTable,
	MembersTable,
	MfaSetup,
	NotificationPreferences,
	PermissionMatrix,
	PlanChangeSummary,
	type PricingPlan,
	PricingTable,
	RecoveryCodes,
	RoleEditor,
	RunAttempts,
	RunsTable,
	SeatsInput,
	SessionsList,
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
	scopes,
	seatPriceOf,
} from "./api";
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

function Usage({ plan, seats }: { plan: string; seats: number }) {
	const usage = useQuery({ queryKey: ["usage"], queryFn: api.billing.usage });

	return (
		<AsyncState query={usage} loading={usage.isPending}>
			{usage.data && (
				<SimpleGrid cols={{ base: 1, sm: 2 }}>
					<UsageMeter label="Seats" used={usage.data.seats} limit={seats} />
					<UsageMeter
						label="Events this month"
						description="Counts again on the 1st"
						used={usage.data.events}
						limit={limitsOf(plan).events}
						compact
					/>
				</SimpleGrid>
			)}
		</AsyncState>
	);
}

export function OverviewPage() {
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const runs = useQuery({ queryKey: ["runs"], queryFn: api.jobs.runs });

	return (
		<Stack p="lg" gap="lg">
			<PageHeader
				title="Overview"
				description="How the workspace is used this month"
				actions={[{ id: "invite", label: "Invite members", href: `${base}/settings/members` }]}
			/>
			{subscription.data && (
				<Panel title="Usage">
					<Usage plan={subscription.data.plan} seats={subscription.data.seats} />
				</Panel>
			)}
			<Panel title="Latest jobs">
				<AsyncState query={runs} loading={runs.isPending}>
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
			<AsyncState query={runs} loading={runs.isPending}>
				<RunsTable
					runs={runs.data ?? []}
					withTableBorder
					borderRadius="md"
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
		<AsyncState
			query={attempts}
			loading={attempts.isPending}
			empty={attempts.data?.length === 0}
			emptyTitle="Waiting for its first try"
		>
			<RunAttempts attempts={attempts.data ?? []} />
		</AsyncState>
	);
}

function MembersPage() {
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const roles = useQuery({ queryKey: ["roles"], queryFn: api.roles.list });
	const members = useQuery({ queryKey: ["members"], queryFn: api.members.list });
	const invites = useQuery({ queryKey: ["invites"], queryFn: api.members.invites });
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="Members" description="Who's in the workspace, and what they can do">
				<InviteMembers
					roles={roles.data ?? []}
					defaultRole="member"
					existingEmails={[
						...(members.data ?? []).flatMap((member) => member.user.email ?? []),
						...(invites.data ?? []).map((invite) => invite.email),
					]}
					seats={
						subscription.data && {
							used: (members.data?.length ?? 0) + (invites.data?.length ?? 0),
							total: subscription.data.seats,
						}
					}
					onSubmit={async (invite) => {
						await api.members.invite(invite);
						await refetch("invites");
					}}
				>
					<Button leftSection={<IconPlus size={16} />}>Invite members</Button>
				</InviteMembers>
			</PageHeader>
			<AsyncState query={members} loading={members.isPending}>
				<MembersTable
					members={members.data ?? []}
					invites={invites.data}
					roles={roles.data ?? []}
					currentUserId="usr_1"
					withTableBorder
					borderRadius="md"
					onRoleChange={async (member, role) => {
						await api.members.changeRole(member.id, role);
						await refetch("members");
					}}
					onRemove={async (member) => {
						await api.members.remove(member.id);
						await refetch("members");
					}}
					onResetTwoStep={async (member) => {
						await api.members.resetTwoStep(member.id);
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

function PlanChange({ current, currentInterval, renewsAt, onDone }: PlanChangeProps) {
	const usage = useQuery({ queryKey: ["usage"], queryFn: api.billing.usage });
	const [interval, setInterval] = useState(currentInterval);
	const [chosen, setChosen] = useState<PricingPlan | null>(null);
	const refetch = useRefetch();

	if (!chosen) {
		return (
			<PricingTable
				plans={plans.map((plan) => ({ ...plan, disabledReason: tooSmall(plan.id, usage.data) }))}
				currentPlan={interval === currentInterval ? current : undefined}
				intervals={intervals}
				interval={interval}
				onIntervalChange={setInterval}
				onSelect={setChosen}
			/>
		);
	}

	const from = priceOf(current, currentInterval);
	const to = priceOf(chosen.id, interval);
	const credit = -Math.round((from * 12) / 30);
	const charge = Math.round((to * 12) / 30);
	const kept = Math.max(0, -(credit + charge));

	return (
		<PlanChangeSummary
			from={{
				name: plans.find((plan) => plan.id === current)?.name ?? current,
				price: { amount: from, currency: "EUR", interval: currentInterval },
			}}
			to={{ name: chosen.name, price: { amount: to, currency: "EUR", interval } }}
			lines={[
				{ label: "Unused time on your current plan", amount: credit },
				{ label: `${chosen.name} for the rest of this period`, amount: charge },
				...(kept > 0 ? [{ label: "Kept as credit for your next invoices", amount: kept }] : []),
			]}
			dueToday={Math.max(0, credit + charge)}
			currency="EUR"
			nextRenewal={{ amount: to, date: renewsAt }}
			onConfirm={async () => {
				await api.billing.changePlan(chosen.id, interval);
				await refetch("subscription");
				onDone();
			}}
			onBack={() => setChosen(null)}
		/>
	);
}

function tooSmall(plan: string, usage: { seats: number; events: number } | undefined) {
	const limits = limitsOf(plan);
	if (!usage) return undefined;
	if (limits.seats !== null && usage.seats > limits.seats)
		return `Allows ${limits.seats} seats, and ${usage.seats} are in use`;
	if (usage.events > limits.events) return "Allows fewer events than you sent this month";
	return undefined;
}

interface PlanChangeProps {
	current: string;
	currentInterval: string;
	renewsAt: Date;
	onDone: () => void;
}

function BillingPage() {
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const paymentMethod = useQuery({ queryKey: ["payment-method"], queryFn: api.billing.paymentMethod });
	const invoices = useQuery({ queryKey: ["invoices"], queryFn: api.billing.invoices });
	const [changing, setChanging] = useState(false);
	const refetch = useRefetch();
	const current = subscription.data;
	const plan = current && plans.find((candidate) => candidate.id === current.plan);

	return (
		<Stack gap="lg">
			<PageHeader title="Billing" description="Your plan, payment method and invoices" />
			<AsyncState query={subscription} loading={subscription.isPending}>
				{subscription.data && plan && (
					<BillingOverview
						plan={plan.name}
						status={subscription.data.status}
						statusLabels={subscriptionStatuses}
						price={{
							amount: priceOf(plan.id, subscription.data.interval),
							currency: "EUR",
							interval: subscription.data.interval,
						}}
						renewsAt={subscription.data.renewsAt}
						nextInvoice={{
							amount:
								priceOf(plan.id, subscription.data.interval) +
								subscription.data.seats * seatPriceOf(plan.id, subscription.data.interval),
							currency: "EUR",
							dueAt: subscription.data.renewsAt,
						}}
						paymentMethod={paymentMethod.data}
						onChangePlan={() => setChanging(true)}
						onUpdatePayment={async () => {
							await api.billing.updatePaymentMethod();
							await refetch("payment-method");
						}}
					>
						<Usage plan={plan.id} seats={subscription.data.seats} />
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
			<Modal opened={changing} onClose={() => setChanging(false)} title="Change plan" size="xl">
				{subscription.data && (
					<PlanChange
						current={subscription.data.plan}
						currentInterval={subscription.data.interval}
						renewsAt={subscription.data.renewsAt}
						onDone={() => setChanging(false)}
					/>
				)}
			</Modal>
			<Panel title="Invoices">
				<AsyncState query={invoices} loading={invoices.isPending}>
					<InvoicesTable
						invoices={invoices.data ?? []}
						statusLabels={invoiceStatuses}
						onDownload={api.billing.invoiceFile}
					/>
				</AsyncState>
			</Panel>
			{current && plan && current.status !== "canceled" && (
				<Group>
					<CancelSubscriptionFlow
						reasons={cancellationReasons}
						endsAt={current.renewsAt}
						offer={({ reason, close }) =>
							reason === "price" && current.interval === "month" ? <YearlyOffer plan={plan.id} onDone={close} /> : null
						}
						onCancel={async (details) => {
							await api.billing.cancel(details);
							await refetch("subscription");
						}}
					>
						<Button variant="light" color="danger">
							Cancel subscription
						</Button>
					</CancelSubscriptionFlow>
				</Group>
			)}
		</Stack>
	);
}

function Seats({ plan, interval, defaultSeats }: { plan: string; interval: string; defaultSeats: number }) {
	const usage = useQuery({ queryKey: ["usage"], queryFn: api.billing.usage });
	const [seats, setSeats] = useState<number | string>(defaultSeats);
	const { pending, failure, run } = useAsyncAction("That didn't work. Try again.");
	const refetch = useRefetch();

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

function YearlyOffer({ plan, onDone }: { plan: string; onDone: () => void }) {
	const { pending, failure, run } = useAsyncAction("That didn't work. Try again.");
	const refetch = useRefetch();

	return (
		<Stack gap="sm" align="flex-start">
			<Text size="sm">Paying yearly costs 20% less, for the same plan.</Text>
			<Button
				loading={pending}
				onClick={() =>
					run(async () => {
						await api.billing.changePlan(plan, "year");
						await refetch("subscription");
						onDone();
					})
				}
			>
				Switch to yearly billing
			</Button>
			{failure && (
				<Text size="sm" c="danger">
					{failure}
				</Text>
			)}
		</Stack>
	);
}

function RolesPage() {
	const roles = useQuery({ queryKey: ["roles"], queryFn: api.roles.list });
	const grants = useQuery({ queryKey: ["grants"], queryFn: api.roles.grants });
	const [creating, setCreating] = useState(false);
	const queryClient = useQueryClient();
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="Roles" description="What each role can do in the workspace">
				<Button leftSection={<IconPlus size={16} />} onClick={() => setCreating(true)}>
					New role
				</Button>
			</PageHeader>
			<AsyncState query={grants} loading={grants.isPending || roles.isPending}>
				{roles.data && grants.data && (
					<Paper withBorder style={{ overflow: "hidden" }}>
						<PermissionMatrix
							roles={roles.data.map((role) =>
								role.value === "owner" ? { ...role, disabledReason: "The owner can do everything" } : role,
							)}
							permissions={permissions}
							value={grants.data}
							onChange={(value) => {
								queryClient.setQueryData(["grants"], value);
								void api.roles.setGrants(value);
							}}
						/>
					</Paper>
				)}
			</AsyncState>
			<Modal opened={creating} onClose={() => setCreating(false)} title="New role" size="lg">
				<RoleEditor
					permissions={permissions}
					existingNames={roles.data?.map((role) => role.label)}
					onSave={async (role) => {
						await api.roles.create(role);
						await refetch("roles", "grants");
						setCreating(false);
					}}
					onCancel={() => setCreating(false)}
				/>
			</Modal>
		</Stack>
	);
}

function NotificationsPage() {
	const preferences = useQuery({ queryKey: ["notifications"], queryFn: api.account.notifications });
	const queryClient = useQueryClient();

	return (
		<Stack gap="lg">
			<PageHeader title="Notifications" description="What Northwind tells you about, and where" />
			<AsyncState query={preferences} loading={preferences.isPending}>
				{preferences.data && (
					<Paper withBorder style={{ overflow: "hidden" }}>
						<NotificationPreferences
							channels={notificationChannels}
							types={notificationTypes}
							value={preferences.data}
							onChange={(value) => {
								queryClient.setQueryData(["notifications"], value);
								void api.account.setNotifications(value);
							}}
						/>
					</Paper>
				)}
			</AsyncState>
		</Stack>
	);
}

function TwoFactorSetup({ onDone }: { onDone: () => void }) {
	const setup = useQuery({ queryKey: ["mfa-setup"], queryFn: api.security.setup });
	const refetch = useRefetch();

	return (
		<AsyncState query={setup} loading={setup.isPending}>
			{setup.data && (
				<MfaSetup
					uri={setup.data.uri}
					secret={setup.data.secret}
					onVerify={async (code) => {
						await api.security.enable(code);
						await refetch("mfa", "recovery-codes");
						onDone();
					}}
				/>
			)}
		</AsyncState>
	);
}

function SecurityPage() {
	const mfa = useQuery({ queryKey: ["mfa"], queryFn: api.security.mfa });
	const [showingCodes, setShowingCodes] = useState(false);
	const codes = useQuery({
		queryKey: ["recovery-codes"],
		queryFn: api.security.recoveryCodes,
		enabled: !!mfa.data?.enabled && showingCodes,
	});
	const sessions = useQuery({ queryKey: ["sessions"], queryFn: api.security.sessions });
	const [settingUp, setSettingUp] = useState(false);
	const refetch = useRefetch();

	return (
		<Stack gap="lg">
			<PageHeader title="Security" description="Two-factor authentication and the devices signed in" />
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
						<Button onClick={() => setSettingUp(true)}>Set up</Button>
					)
				}
			>
				<AsyncState query={mfa} loading={mfa.isPending}>
					{mfa.data?.enabled ? (
						<Stack gap="md" align="flex-start">
							<Text size="sm" c="dimmed">
								On. Signing in also asks for a code from your authenticator app.
							</Text>
							{showingCodes ? (
								<AsyncState query={codes} loading={codes.isPending}>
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
								<Button variant="default" onClick={() => setShowingCodes(true)}>
									Show recovery codes
								</Button>
							)}
						</Stack>
					) : (
						<Text size="sm" c="dimmed">
							Off. Signing in only asks for your password.
						</Text>
					)}
				</AsyncState>
			</Panel>
			<Modal opened={settingUp} onClose={() => setSettingUp(false)} title="Set up two-factor authentication" size="lg">
				<TwoFactorSetup onDone={() => setSettingUp(false)} />
			</Modal>
			<Panel title="Signed-in devices">
				<AsyncState query={sessions} loading={sessions.isPending}>
					<SessionsList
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
			<AsyncState query={keys} loading={keys.isPending}>
				<ApiKeysTable
					keys={keys.data ?? []}
					scopes={scopes}
					withTableBorder
					borderRadius="md"
					onRevoke={async (key) => {
						await api.developers.revokeKey(key.id);
						await refetch("api-keys");
					}}
				/>
			</AsyncState>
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
			<AsyncState query={webhooks} loading={webhooks.isPending}>
				<WebhooksTable
					endpoints={webhooks.data ?? []}
					withTableBorder
					borderRadius="md"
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
				<AsyncState query={deliveries} loading={deliveries.isPending}>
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
			{ label: "Members", href: `${base}/settings/members`, icon: <IconUsers size={18} /> },
			{ label: "Roles", href: `${base}/settings/roles`, icon: <IconUserShield size={18} /> },
			{ label: "Billing", href: `${base}/settings/billing`, icon: <IconCreditCard size={18} /> },
		],
	},
	{
		label: "Account",
		items: [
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
				<Route path="members" element={<MembersPage />} />
				<Route path="roles" element={<RolesPage />} />
				<Route path="billing" element={<BillingPage />} />
				<Route path="security" element={<SecurityPage />} />
				<Route path="notifications" element={<NotificationsPage />} />
				<Route path="api-keys" element={<ApiKeysPage />} />
				<Route path="webhooks" element={<WebhooksPage />} />
			</Routes>
		</SettingsLayout>
	);
}
