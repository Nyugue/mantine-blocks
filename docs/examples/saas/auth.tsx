import { Anchor, Text } from "@mantine/core";
import { IconAnchor, IconBrandGithub, IconBrandGoogle, IconFeather, IconWind } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AsyncState } from "mantine-blocks";
import {
	AcceptInviteCard,
	CreateWorkspaceCard,
	ForgotPasswordCard,
	MfaChallengeCard,
	passwordRules,
	ResetPasswordCard,
	SignInCard,
	SignUpCard,
	type Workspace,
	WorkspacePicker,
} from "mantine-saas-kit";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { api } from "./api";
import { base } from "./base";

const rules = [passwordRules.minLength(12), passwordRules.number()];

export const providers = [
	{ value: "google", label: "Google", icon: <IconBrandGoogle /> },
	{ value: "github", label: "GitHub", icon: <IconBrandGithub /> },
];

const logos: Record<string, Pick<Workspace, "icon" | "color">> = {
	ws_northwind: { icon: <IconWind size="1.1em" />, color: "teal" },
	ws_kestrel: { icon: <IconFeather size="1.1em" />, color: "orange" },
	ws_harbor: { icon: <IconAnchor size="1.1em" />, color: "indigo" },
};

export const withLogos = (workspaces: Workspace[]) =>
	workspaces.map((workspace) => ({ ...workspace, ...logos[workspace.id] }));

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
		navigate(`${base}/workspaces`);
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
				sentDescription={(email) => `We sent a link to ${email}. Open it on this device to carry on.`}
				onSubmit={async (values) => {
					if (values.method === "link") {
						return api.auth.sendLink(values.email);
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
			withCheckEmail
			onSubmit={({ email }) => api.auth.signUp({ email })}
			onResend={api.auth.sendLink}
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
			successMessage="Your password is changed. Sign in with it."
			onSubmit={async (password) => {
				await api.auth.resetPassword(password);
				navigate(`${base}/sign-in`);
			}}
		/>
	);
}

export function InvitePage() {
	const navigate = useNavigate();
	const invite = useQuery({ queryKey: ["invite"], queryFn: api.invite.get });

	return (
		<AsyncState query={invite}>
			{invite.data && (
				<AcceptInviteCard
					workspace={invite.data.workspace}
					invitedBy={invite.data.invitedBy}
					memberRole={invite.data.role}
					email={invite.data.email}
					onAccept={async () => {
						await api.invite.accept();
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

export function WorkspacesPage() {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const workspaces = useQuery({ queryKey: ["workspaces"], queryFn: api.workspaces.list, select: withLogos });
	const session = useQuery({ queryKey: ["session"], queryFn: api.auth.session });

	return (
		<AsyncState query={workspaces}>
			<WorkspacePicker
				workspaces={workspaces.data ?? []}
				name={session.data?.name}
				email={session.data?.email}
				createHref={`${base}/new-workspace`}
				onPick={async (id) => {
					await api.workspaces.switch(id);
					navigate(base);
				}}
				onSignOut={async () => {
					await api.auth.signOut();
					queryClient.removeQueries();
					navigate(`${base}/sign-in`);
				}}
			/>
		</AsyncState>
	);
}

export function NewWorkspacePage() {
	const navigate = useNavigate();

	return (
		<CreateWorkspaceCard
			workspacesHref={`${base}/workspaces`}
			onSubmit={async ({ name }) => {
				await api.workspaces.create(name);
				navigate(base);
			}}
		/>
	);
}
