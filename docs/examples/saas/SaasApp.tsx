import { Anchor, Center, Loader, Text } from "@mantine/core";
import { IconBriefcase, IconChartBar, IconInbox, IconSettings } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
	AppFrame,
	BlocksProvider,
	CommandPalette,
	DevTools,
	type Run,
	RunsTable,
	SystemBanner,
	UserMenu,
} from "mantine-blocks";
import { RouterBlocker } from "mantine-blocks/react-router";
import { PaymentFailedBanner, SignInSplit, TrialEndingBanner, WorkspaceSwitcher } from "mantine-saas-kit";
import { NuqsAdapter } from "nuqs/adapters/react-router/v8";
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router";
import { shikiAdapter } from "../../shikiAdapter";
import { api } from "./api";
import {
	ForgotPasswordPage,
	InvitePage,
	NewWorkspacePage,
	ResetPasswordPage,
	SignInPage,
	SignUpPage,
	TwoFactorPage,
	WorkspacesPage,
	withLogos,
} from "./auth";
import { base } from "./base";
import { InboxPage } from "./inbox";
import { JobsPage, OverviewPage, SettingsPages, settingsSections } from "./pages";

export function meta() {
	return [{ title: "SaaS example | Mantine blocks" }];
}

export { clientLoader, HydrateFallback } from "../clientOnly";

const defaultFormats = { locale: "en-GB", currency: "EUR" };

const startOf = (run: Run) => (run.startedAt ? new Date(run.startedAt).getTime() : Number.POSITIVE_INFINITY);

const authPages = [
	{ label: "Sign in", to: "sign-in" },
	{ label: "Sign up", to: "sign-up" },
	{ label: "Forgot password", to: "forgot-password" },
	{ label: "Reset password", to: "reset-password" },
	{ label: "Two-factor", to: "two-factor" },
	{ label: "Invite", to: "invite" },
];

function AuthLayout() {
	return (
		<SignInSplit
			logo={
				<Text fw={600} size="lg">
					Northwind Analytics
				</Text>
			}
			footer={authPages.map((page) => (
				<Anchor
					key={page.to}
					size="xs"
					c="dimmed"
					renderRoot={(props) => <Link {...props} to={`${base}/${page.to}`} />}
				>
					{page.label}
				</Anchor>
			))}
		>
			<Outlet />
		</SignInSplit>
	);
}

const settingsPlaces = { label: "Settings", items: settingsSections.flatMap((section) => section.items) };

function AppLayout() {
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const session = useQuery({ queryKey: ["session"], queryFn: api.auth.session });
	const workspace = useQuery({ queryKey: ["workspace"], queryFn: api.workspaces.current });
	const workspaces = useQuery({ queryKey: ["workspaces"], queryFn: api.workspaces.list, select: withLogos });
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const unread = useQuery({ queryKey: ["inbox", "unread"], queryFn: api.inbox.unreadCount });
	const runs = useQuery({
		queryKey: ["runs"],
		queryFn: api.jobs.runs,
		select: (data) => data.toSorted((a, b) => startOf(b) - startOf(a)),
	});

	const running = runs.data?.filter((run) => run.status === "running" || run.status === "queued").length;

	const sections = [
		{
			items: [
				{ label: "Overview", href: base, icon: <IconChartBar /> },
				{
					label: "Inbox",
					href: `${base}/inbox`,
					icon: <IconInbox />,
					badge: unread.data || undefined,
				},
				{ label: "Jobs", href: `${base}/jobs`, icon: <IconBriefcase /> },
			],
		},
	];

	if (session.isPending) {
		return (
			<Center h="100dvh">
				<Loader />
			</Center>
		);
	}

	if (!session.data) {
		return <Navigate to={`${base}/sign-in`} replace />;
	}

	return (
		<AppFrame
			title="Northwind Analytics"
			sections={sections}
			bottomSections={[
				{
					items: [
						{
							label: "Settings",
							href: `${base}/settings/members`,
							matchPath: `${base}/settings`,
							icon: <IconSettings />,
						},
					],
				},
			]}
			search={<CommandPalette navigation={[...sections, settingsPlaces]} />}
			currentPath={pathname}
			devTools={
				<DevTools
					label={
						running ? `Developer tools: ${running} ${running === 1 ? "job" : "jobs"} running or queued` : undefined
					}
					panels={[
						{
							label: "Jobs",
							icon: <IconBriefcase />,
							badge: running,
							content: <RunsTable runs={runs.data ?? []} />,
						},
					]}
				/>
			}
			switcher={
				<WorkspaceSwitcher
					workspaces={workspaces.data ?? []}
					value={workspace.data ?? null}
					onChange={(id) => api.workspaces.switch(id)}
				/>
			}
			banner={
				<>
					<SystemBanner kind="environment">
						A made-up analytics product built with the SaaS kit, on data that resets when you reload.
					</SystemBanner>
					<TrialEndingBanner endsAt={subscription.data?.trialEndsAt} choosePlanHref={`${base}/settings/billing`} />
					{subscription.data?.failedPayment && (
						<PaymentFailedBanner
							amount={subscription.data.failedPayment.amount}
							suspendsAt={subscription.data.failedPayment.suspendsAt}
							onUpdatePayment={() => api.billing.updatePaymentMethod()}
						/>
					)}
				</>
			}
			userMenu={
				<UserMenu
					user={session.data}
					onSignOut={async () => {
						await api.auth.signOut();
						queryClient.removeQueries();
						navigate(`${base}/sign-in`);
					}}
				/>
			}
		>
			<Routes>
				<Route index element={<OverviewPage />} />
				<Route path="inbox" element={<InboxPage />} />
				<Route path="jobs" element={<JobsPage />} />
				<Route path="settings/*" element={<SettingsPages />} />
			</Routes>
		</AppFrame>
	);
}

export default function SaasApp() {
	return (
		<BlocksProvider
			defaultColorScheme="auto"
			defaultTheme={{ primaryColor: "teal" }}
			defaultFormats={defaultFormats}
			linkComponent={Link}
			blockerComponent={RouterBlocker}
			codeHighlightAdapter={shikiAdapter}
		>
			<NuqsAdapter>
				<Routes>
					<Route element={<AuthLayout />}>
						<Route path="sign-in" element={<SignInPage />} />
						<Route path="sign-up" element={<SignUpPage />} />
						<Route path="forgot-password" element={<ForgotPasswordPage />} />
						<Route path="reset-password" element={<ResetPasswordPage />} />
						<Route path="two-factor" element={<TwoFactorPage />} />
						<Route path="invite" element={<InvitePage />} />
						<Route path="workspaces" element={<WorkspacesPage />} />
						<Route path="new-workspace" element={<NewWorkspacePage />} />
					</Route>
					<Route path="*" element={<AppLayout />} />
				</Routes>
			</NuqsAdapter>
		</BlocksProvider>
	);
}
