import {
	Alert,
	Anchor,
	type BoxProps,
	Button,
	Divider,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Paper,
	PasswordInput,
	Stack,
	Text,
	TextInput,
	Title,
	useProps,
} from "@mantine/core";
import { IconMail } from "@tabler/icons-react";
import { type ReactNode, useRef, useState } from "react";
import { useAsyncAction } from "../../shared/asyncAction";
import { useBlocksSettings } from "../../theme/BlocksProvider";

export type SignInMethod = "password" | "link";

export interface SignInValues {
	method: SignInMethod;
	email: string;
	/** With the password method */
	password?: string;
}

export interface SignInCardProps extends BoxProps, ElementProps<"form", "onSubmit" | "title"> {
	/** @default "Sign in" */
	title?: ReactNode;
	description?: ReactNode;
	/** The ways to sign in with an email, the first one shown first. With both, a button switches between them. @default ["password"] */
	methods?: SignInMethod[];
	defaultEmail?: string;
	/** Signs in, or sends the link. It may be async: the button stays pending and the card shows the error if it throws. */
	onSubmit: (values: SignInValues) => unknown;
	/** Adds a single sign-on button above the email, which may be async like `onSubmit` */
	onSso?: () => unknown;
	/** Shows a link to reset the password, through the provider's `linkComponent` */
	forgotPasswordHref?: string;
	/** Shows a link to create an account, through the provider's `linkComponent` */
	signUpHref?: string;
	/** An error from elsewhere, such as a single sign-on that failed */
	error?: ReactNode;
	/** @default "Email" */
	emailLabel?: ReactNode;
	/** @default "name@company.com" */
	emailPlaceholder?: string;
	/** @default "Enter an email address like name@company.com" */
	invalidEmailMessage?: ReactNode;
	/** @default "Password" */
	passwordLabel?: ReactNode;
	/** Button of the password method @default "Sign in" */
	signInLabel?: ReactNode;
	/** Button of the link method @default "Email me a sign-in link" */
	sendLinkLabel?: ReactNode;
	/** Switches to the password method @default "Use a password instead" */
	usePasswordLabel?: ReactNode;
	/** Switches to the link method @default "Email me a link instead" */
	useLinkLabel?: ReactNode;
	/** @default "Forgot password?" */
	forgotPasswordLabel?: ReactNode;
	/** @default "Create an account" */
	signUpLabel?: ReactNode;
	/** @default "Continue with SSO" */
	ssoLabel?: ReactNode;
	/** Between the single sign-on button and the email @default "or" */
	orLabel?: ReactNode;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type SignInCardFactory = Factory<{
	props: SignInCardProps;
	ref: HTMLFormElement;
}>;

const defaultProps = {
	title: "Sign in",
	methods: ["password"],
	emailLabel: "Email",
	emailPlaceholder: "name@company.com",
	invalidEmailMessage: "Enter an email address like name@company.com",
	passwordLabel: "Password",
	signInLabel: "Sign in",
	sendLinkLabel: "Email me a sign-in link",
	usePasswordLabel: "Use a password instead",
	useLinkLabel: "Email me a link instead",
	forgotPasswordLabel: "Forgot password?",
	signUpLabel: "Create an account",
	ssoLabel: "Continue with SSO",
	orLabel: "or",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SignInCardProps>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SignInCard = factory<SignInCardFactory>((_props) => {
	"use memo";

	const {
		title,
		description,
		methods,
		defaultEmail,
		onSubmit,
		onSso,
		forgotPasswordHref,
		signUpHref,
		error,
		emailLabel,
		emailPlaceholder,
		invalidEmailMessage,
		passwordLabel,
		signInLabel,
		sendLinkLabel,
		usePasswordLabel,
		useLinkLabel,
		forgotPasswordLabel,
		signUpLabel,
		ssoLabel,
		orLabel,
		errorMessage,
		...others
	} = useProps("SignInCard", defaultProps, _props);

	const { linkComponent: Link } = useBlocksSettings();
	const submission = useAsyncAction(errorMessage);
	const sso = useAsyncAction(errorMessage);

	const [chosen, setChosen] = useState<SignInMethod | null>(null);
	const [email, setEmail] = useState(defaultEmail ?? "");
	const [password, setPassword] = useState("");
	const [invalidEmail, setInvalidEmail] = useState(false);
	const emailInput = useRef<HTMLInputElement>(null);

	const method = chosen !== null && methods.includes(chosen) ? chosen : (methods[0] ?? "password");
	const other = methods.find((candidate) => candidate !== method);
	const failure = sso.failure ?? submission.failure ?? error;
	const pending = submission.pending || sso.pending;

	const submit = () => {
		if (!emailPattern.test(email.trim())) {
			setInvalidEmail(true);
			emailInput.current?.focus();
			return;
		}

		setInvalidEmail(false);
		submission.run(() =>
			onSubmit({ method, email: email.trim(), password: method === "password" ? password : undefined }),
		);
	};

	return (
		<Paper
			component="form"
			withBorder
			p="xl"
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				submit();
			}}
			{...others}
		>
			<Stack gap="md">
				<div>
					<Title order={1} size="h3">
						{title}
					</Title>
					{description && (
						<Text size="sm" c="dimmed" mt={4}>
							{description}
						</Text>
					)}
				</div>

				{failure && (
					<Alert color="danger" variant="light" role="alert">
						{failure}
					</Alert>
				)}

				{onSso && (
					<>
						<Button fullWidth loading={sso.pending} disabled={submission.pending} onClick={() => sso.run(onSso)}>
							{ssoLabel}
						</Button>
						<Divider label={orLabel} labelPosition="center" />
					</>
				)}

				<TextInput
					ref={emailInput}
					label={emailLabel}
					placeholder={emailPlaceholder}
					type="email"
					autoComplete="email"
					value={email}
					onChange={(event) => setEmail(event.currentTarget.value)}
					error={invalidEmail && invalidEmailMessage}
				/>

				{method === "password" && (
					<PasswordInput
						label={passwordLabel}
						autoComplete="current-password"
						value={password}
						onChange={(event) => setPassword(event.currentTarget.value)}
					/>
				)}

				<Button
					type="submit"
					fullWidth
					variant={onSso ? "default" : "filled"}
					loading={submission.pending}
					disabled={sso.pending || (method === "password" && password === "")}
					leftSection={method === "link" ? <IconMail size="1em" aria-hidden /> : undefined}
				>
					{method === "link" ? sendLinkLabel : signInLabel}
				</Button>

				{(other || (method === "password" && forgotPasswordHref)) && (
					<Group justify="center" gap="md">
						{other && (
							<Anchor component="button" type="button" size="sm" disabled={pending} onClick={() => setChosen(other)}>
								{other === "link" ? useLinkLabel : usePasswordLabel}
							</Anchor>
						)}
						{method === "password" && forgotPasswordHref && (
							<Anchor size="sm" renderRoot={(root) => <Link {...root} href={forgotPasswordHref} />}>
								{forgotPasswordLabel}
							</Anchor>
						)}
					</Group>
				)}

				{signUpHref && (
					<Anchor size="sm" ta="center" renderRoot={(root) => <Link {...root} href={signUpHref} />}>
						{signUpLabel}
					</Anchor>
				)}
			</Stack>
		</Paper>
	);
});

SignInCard.displayName = "mantine-blocks/SignInCard";
