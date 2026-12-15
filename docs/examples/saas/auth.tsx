import { Anchor, Text } from "@mantine/core";
import { IconBrandGithub, IconBrandGoogle } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AsyncState, notifications } from "mantine-blocks";
import {
	AcceptInviteCard,
	CheckEmailCard,
	ForgotPasswordCard,
	MfaChallengeCard,
	passwordRules,
	ResetPasswordCard,
	SessionExpiredCard,
	SignInCard,
	SignUpCard,
} from "mantine-saas-kit";
import type { ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { api } from "./api";
import { base } from "./base";

const rules = [passwordRules.minLength(12), passwordRules.number()];

export const providers = [
	{ value: "google", label: "Google", icon: <IconBrandGoogle size={16} /> },
	{ value: "github", label: "GitHub", icon: <IconBrandGithub size={16} /> },
];

function ExampleNote({ children }: { children: ReactNode }) {
	return (
		<Text size="sm" c="dimmed" ta="center" mt="md">
			{children}
		</Text>
	);
}

function useEnter() {
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	return async () => {
		await queryClient.invalidateQueries({ queryKey: ["session"], refetchType: "all" });
		navigate(base);
	};
}

export function SignInPage() {
	const navigate = useNavigate();
	const enter = useEnter();

	return (
		<>
			<SignInCard
				defaultEmail="ada@northwind.dev"
				methods={["password", "link"]}
				forgotPasswordHref={`${base}/forgot-password`}
				signUpHref={`${base}/sign-up`}
				providers={providers}
				onProvider={async (provider) => {
					await api.auth.signInWith(provider);
					await enter();
				}}
				onSubmit={async (values) => {
					if (values.method === "link") {
						await api.auth.sendLink(values.email);
						navigate(`${base}/check-email`, { state: { email: values.email } });
						return;
					}
					const { mfa } = await api.auth.signIn(values);
					if (mfa) {
						navigate(`${base}/two-factor`);
						return;
					}
					await api.auth.completeSignIn();
					await enter();
				}}
			/>
			<ExampleNote>Any email signs in, while the password "wrong" and GitHub fail.</ExampleNote>
		</>
	);
}

export function TwoFactorPage() {
	const enter = useEnter();

	return (
		<>
			<MfaChallengeCard
				signInHref={`${base}/sign-in`}
				onSubmit={async ({ code }) => {
					await api.auth.verify(code);
					await enter();
				}}
			/>
			<ExampleNote>Any code but 000000 works here.</ExampleNote>
		</>
	);
}

export function SignUpPage() {
	const navigate = useNavigate();
	const enter = useEnter();

	return (
		<SignUpCard
			passwordRules={rules}
			signInHref={`${base}/sign-in`}
			providers={providers}
			onProvider={async (provider) => {
				await api.auth.signInWith(provider);
				await enter();
			}}
			terms={
				<>
					By creating an account, you agree to the <Anchor inherit>terms of service</Anchor>.
				</>
			}
			onSubmit={async ({ email }) => {
				await api.auth.signUp({ email });
				navigate(`${base}/check-email`, { state: { email } });
			}}
		/>
	);
}

export function CheckEmailPage() {
	const { state } = useLocation();
	const email = (state as { email?: string } | null)?.email ?? "ada@northwind.dev";

	return (
		<CheckEmailCard
			email={email}
			description={(address) => `We sent a link to ${address}. Open it on this device to carry on.`}
			onResend={() => api.auth.sendLink(email)}
			signInHref={`${base}/sign-in`}
		/>
	);
}

export function ForgotPasswordPage() {
	return (
		<>
			<ForgotPasswordCard
				defaultEmail="ada@northwind.dev"
				signInHref={`${base}/sign-in`}
				onSubmit={api.auth.sendReset}
			/>
			<ExampleNote>
				This example sends no email:{" "}
				<Anchor inherit renderRoot={(props) => <Link {...props} to={`${base}/reset-password`} />}>
					open the reset link
				</Anchor>
				.
			</ExampleNote>
		</>
	);
}

export function ResetPasswordPage() {
	const navigate = useNavigate();

	return (
		<ResetPasswordCard
			email="ada@northwind.dev"
			passwordRules={rules}
			signInHref={`${base}/sign-in`}
			onSubmit={async (password) => {
				await api.auth.resetPassword(password);
				notifications.show({ color: "success", message: "Your password is changed. Sign in with it." });
				navigate(`${base}/sign-in`);
			}}
		/>
	);
}

export function InvitePage() {
	const navigate = useNavigate();
	const invite = useQuery({ queryKey: ["invite"], queryFn: api.invite.get });

	return (
		<AsyncState query={invite} loading={invite.isPending}>
			{invite.data && (
				<AcceptInviteCard
					workspace={invite.data.workspace}
					invitedBy={invite.data.invitedBy}
					memberRole={invite.data.role}
					email={invite.data.email}
					onAccept={async () => {
						await api.invite.accept();
						notifications.show({ color: "success", message: `You joined ${invite.data.workspace.name}.` });
						navigate(`${base}/sign-in`);
					}}
					onDecline={async () => {
						await api.invite.decline();
						navigate(`${base}/sign-in`);
					}}
				/>
			)}
		</AsyncState>
	);
}

export function SessionExpiredPage() {
	const account = useQuery({ queryKey: ["last-account"], queryFn: api.auth.lastAccount });

	if (account.isPending) return null;
	if (!account.data) return <Navigate to={`${base}/sign-in`} replace />;

	return <SessionExpiredCard email={account.data} signInHref={`${base}/sign-in`} />;
}
