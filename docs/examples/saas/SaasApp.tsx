import { Anchor, Center, Image, Loader, Text } from "@mantine/core";
import { IconBriefcase, IconChartBar, IconInbox, IconSettings } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppFrame, BlocksProvider, DevTools, RunsTable, SystemBanner, UserMenu } from "mantine-blocks";
import { PaymentFailedBanner, SignInSplit, TrialEndingBanner, WorkspaceSwitcher } from "mantine-saas-kit";
import { NuqsAdapter } from "nuqs/adapters/react-router/v8";
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router";
import { shikiAdapter } from "../../shikiAdapter";
import { api } from "./api";
import {
	ForgotPasswordPage,
	InvitePage,
	ResetPasswordPage,
	SignInPage,
	SignUpPage,
	TwoFactorPage,
	WorkspacesPage,
} from "./auth";
import { base } from "./base";
import { InboxPage } from "./inbox";
import { JobsPage, OverviewPage, SettingsPages } from "./pages";

export function meta() {
	return [{ title: "SaaS example | Mantine blocks" }];
}

export async function clientLoader() {
	return null;
}

clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return (
		<BlocksProvider defaultColorScheme="auto">
			<Center h="100dvh">
				<Loader />
			</Center>
		</BlocksProvider>
	);
}

const defaultFormats = { locale: "en-GB", currency: "EUR" };

const authPages = [
	{ label: "Sign in", to: "sign-in" },
	{ label: "Sign up", to: "sign-up" },
	{ label: "Forgot password", to: "forgot-password" },
	{ label: "Reset password", to: "reset-password" },
	{ label: "Two-factor", to: "two-factor" },
	{ label: "Invite", to: "invite" },
];

function AuthLayout({ withPicture = false }: { withPicture?: boolean }) {
	return (
		<SignInSplit
			logo={
				<Text fw={700} size="lg">
					Northwind Analytics
				</Text>
			}
			aside={
				withPicture && (
					<Image src={`${import.meta.env.BASE_URL}mountains.jpg`} alt="" pos="absolute" inset={0} h="100%" />
				)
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

const bottomSections = [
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
];

function AppLayout() {
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const session = useQuery({ queryKey: ["session"], queryFn: api.auth.session });
	const workspace = useQuery({ queryKey: ["workspace"], queryFn: api.workspaces.current });
	const workspaces = useQuery({ queryKey: ["workspaces"], queryFn: api.workspaces.list });
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });
	const unread = useQuery({ queryKey: ["inbox", "unread"], queryFn: api.inbox.unreadCount });
	const runs = useQuery({ queryKey: ["runs"], queryFn: api.jobs.runs });
	const running = runs.data?.filter((run) => run.status === "running" || run.status === "queued").length;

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
			sections={[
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
			]}
			bottomSections={bottomSections}
			currentPath={pathname}
			devTools={
				<DevTools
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
					onChange={async (id) => {
						await api.workspaces.switch(id);
						await queryClient.invalidateQueries();
					}}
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
							onUpdatePayment={async () => {
								await api.billing.updatePaymentMethod();
								await queryClient.invalidateQueries({ queryKey: ["subscription"] });
								await queryClient.invalidateQueries({ queryKey: ["payment-method"] });
							}}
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
			codeHighlightAdapter={shikiAdapter}
		>
			<NuqsAdapter>
				<Routes>
					<Route element={<AuthLayout withPicture />}>
						<Route path="sign-in" element={<SignInPage />} />
						<Route path="sign-up" element={<SignUpPage />} />
						<Route path="forgot-password" element={<ForgotPasswordPage />} />
						<Route path="reset-password" element={<ResetPasswordPage />} />
						<Route path="two-factor" element={<TwoFactorPage />} />
						<Route path="invite" element={<InvitePage />} />
						<Route path="workspaces" element={<WorkspacesPage />} />
					</Route>
					<Route path="*" element={<AppLayout />} />
				</Routes>
			</NuqsAdapter>
		</BlocksProvider>
	);
}
