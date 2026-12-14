import { Anchor, Box, Center, Group, Loader, Stack, Text } from "@mantine/core";
import { IconBriefcase, IconChartBar, IconSettings } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppFrame, BlocksProvider, type Statuses, SystemBanner, UserMenu } from "mantine-blocks";
import { PaymentFailedBanner, TrialEndingBanner, WorkspaceSwitcher } from "mantine-saas-kit";
import { NuqsAdapter } from "nuqs/adapters/react-router/v8";
import type { ComponentProps } from "react";
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router";
import { api, workspaces } from "./api";
import {
	CheckEmailPage,
	ForgotPasswordPage,
	InvitePage,
	ResetPasswordPage,
	SignInPage,
	SignUpPage,
	TwoFactorPage,
} from "./auth";
import { base } from "./base";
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

const statuses = {
	member: { active: "success", invited: "info", suspended: "neutral" },
	invoice: { paid: "success", due: "warning", overdue: "danger" },
	subscription: { trialing: "info", active: "success", past_due: "warning", unpaid: "danger", canceled: "neutral" },
	delivery: { succeeded: "success", failed: "danger", pending: "info" },
	run: { queued: "neutral", running: "info", succeeded: "success", failed: "danger", canceled: "neutral" },
} satisfies Statuses;

const defaultFormats = { locale: "en-GB", currency: "EUR" };

function RouterLink({ href = "", ...others }: ComponentProps<"a">) {
	return <Link to={href} {...others} />;
}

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
		<Center component="main" mih="100dvh" p="md">
			<Stack w="100%" maw={560} gap="lg" align="center">
				<Text fw={700} size="lg" ta="center">
					Northwind Analytics
				</Text>
				<Box w="100%" maw={400}>
					<Outlet />
				</Box>
				<Group justify="center" gap="xs">
					{authPages.map((page) => (
						<Anchor
							key={page.to}
							size="xs"
							c="dimmed"
							renderRoot={(props) => <Link {...props} to={`${base}/${page.to}`} />}
						>
							{page.label}
						</Anchor>
					))}
				</Group>
			</Stack>
		</Center>
	);
}

const sections = [
	{
		label: "Analytics",
		items: [
			{ label: "Overview", href: base, icon: <IconChartBar size={18} /> },
			{ label: "Jobs", href: `${base}/jobs`, icon: <IconBriefcase size={18} /> },
		],
	},
];

const bottomSections = [
	{
		items: [
			{
				label: "Settings",
				href: `${base}/settings/members`,
				matchPath: `${base}/settings`,
				icon: <IconSettings size={18} />,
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
	const subscription = useQuery({ queryKey: ["subscription"], queryFn: api.billing.subscription });

	if (session.isPending) {
		return (
			<Center h="100dvh">
				<Loader />
			</Center>
		);
	}

	if (!session.data) return <Navigate to={`${base}/sign-in`} replace />;

	return (
		<AppFrame
			title="Northwind Analytics"
			sections={sections}
			bottomSections={bottomSections}
			currentPath={pathname}
			switcher={
				<WorkspaceSwitcher
					workspaces={workspaces}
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
					{subscription.data?.trialEndsAt && (
						<TrialEndingBanner endsAt={subscription.data.trialEndsAt} choosePlanHref={`${base}/settings/billing`} />
					)}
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
			statuses={statuses}
			defaultFormats={defaultFormats}
			linkComponent={RouterLink}
		>
			<NuqsAdapter>
				<Routes>
					<Route element={<AuthLayout />}>
						<Route path="sign-in" element={<SignInPage />} />
						<Route path="sign-up" element={<SignUpPage />} />
						<Route path="check-email" element={<CheckEmailPage />} />
						<Route path="forgot-password" element={<ForgotPasswordPage />} />
						<Route path="reset-password" element={<ResetPasswordPage />} />
						<Route path="two-factor" element={<TwoFactorPage />} />
						<Route path="invite" element={<InvitePage />} />
					</Route>
					<Route path="*" element={<AppLayout />} />
				</Routes>
			</NuqsAdapter>
		</BlocksProvider>
	);
}
