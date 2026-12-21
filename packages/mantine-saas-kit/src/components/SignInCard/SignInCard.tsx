import {
	Anchor,
	type BoxProps,
	Button,
	Divider,
	type ElementProps,
	type Factory,
	factory,
	PasswordInput,
	Stack,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconMail } from "@tabler/icons-react";
import { isEmail, useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AuthCard, AuthError } from "../../shared/AuthCard";
import { CheckEmailStep, checkEmailDefaults } from "../../shared/CheckEmailStep";
import { ProviderButtons, type SignInProvider } from "../../shared/signInProviders";

export type SignInMethod = "password" | "link";

export interface SignInValues {
	method: SignInMethod;
	email: string;
	/** With the password method */
	password?: string;
}

export type SignInCardStylesNames = "root" | "inner" | "icon" | "header" | "title" | "description" | "error" | "resent";

export interface SignInCardProps
	extends BoxProps,
		StylesApiProps<SignInCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
	/** Shown after the card's own fields and before its button, such as a captcha */
	children?: ReactNode;
	/** @default "Sign in" */
	title?: ReactNode;
	description?: ReactNode;
	/** The ways to sign in with an email, the first one shown first. With both, a button switches between them. @default ["password"] */
	methods?: SignInMethod[];
	/** The email the field starts with, such as the one last used on this device */
	defaultEmail?: string;
	/** Signs in, or sends the link. It may be async: the button stays pending and the card shows the error if it throws. Once a link is sent, the card asks to check the email, and its resend calls `onSubmit` again. Without it, the card shows only its `providers`. */
	onSubmit?: (values: SignInValues) => unknown;
	/** Services to sign in with, such as Google or a company's single sign-on, each a button above the email */
	providers?: SignInProvider[];
	/** Signs in with the picked provider's `value`. It may be async like `onSubmit`, such as while it redirects. */
	onProvider?: (provider: string) => unknown;
	/** Shows a link to reset the password, through the provider's `linkComponent` */
	forgotPasswordHref?: string;
	/** Shows a link to create an account, through the provider's `linkComponent` */
	signUpHref?: string;
	/** An error from elsewhere, such as a provider's sign-in that failed */
	error?: ReactNode;
	/** Seconds before the link can be sent again, once sent @default 30 */
	resendCooldown?: number;
	/** @default "Email" */
	emailLabel?: string;
	/** @default "name@company.com" */
	emailPlaceholder?: string;
	/** @default "Enter an email address like name@company.com" */
	invalidEmailMessage?: ReactNode;
	/** @default "Password" */
	passwordLabel?: string;
	/** @default "Enter your password" */
	missingPasswordMessage?: ReactNode;
	/** Button of the password method @default "Sign in" */
	submitLabel?: string;
	/** Button of the link method @default "Email me a sign-in link" */
	sendLinkLabel?: string;
	/** Switches to the password method @default "Use a password instead" */
	usePasswordLabel?: string;
	/** Switches to the link method @default "Email me a link instead" */
	useLinkLabel?: string;
	/** @default "Forgot password?" */
	forgotPasswordLabel?: string;
	/** @default "Create an account" */
	signUpLabel?: string;
	/** A provider's button @default (label) => `Continue with ${label}` */
	providerLabel?: (label: string) => string;
	/** Between the providers and the email @default "or" */
	orLabel?: string;
	/** Title once the link is sent @default "Check your email" */
	sentTitle?: ReactNode;
	/** Description once the link is sent @default (email) => `If an account uses ${email}, we sent it a link to sign in.` */
	sentDescription?: (email: string) => ReactNode;
	/** Sends the link again, once sent @default "Resend the email" */
	resendLabel?: string;
	/** The resend button during the cooldown @default (seconds, formattedSeconds) => `Resend in ${formattedSeconds}s` */
	resendCountdownLabel?: (seconds: number, formattedSeconds: string) => string;
	/** Shown once the link went again @default "We sent the email again." */
	resentMessage?: ReactNode;
	/** The button back to the form, once the email is sent @default "Use a different email" */
	backLabel?: string;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type SignInCardFactory = Factory<{
	props: SignInCardProps;
	ref: HTMLFormElement;
	stylesNames: SignInCardStylesNames;
}>;

const defaultProps = {
	title: "Sign in",
	methods: ["password"],
	emailLabel: "Email",
	emailPlaceholder: "name@company.com",
	invalidEmailMessage: "Enter an email address like name@company.com",
	passwordLabel: "Password",
	missingPasswordMessage: "Enter your password",
	submitLabel: "Sign in",
	sendLinkLabel: "Email me a sign-in link",
	usePasswordLabel: "Use a password instead",
	useLinkLabel: "Email me a link instead",
	forgotPasswordLabel: "Forgot password?",
	signUpLabel: "Create an account",
	providerLabel: (label: string) => `Continue with ${label}`,
	orLabel: "or",
	...checkEmailDefaults,
	sentDescription: (email: string) => `If an account uses ${email}, we sent it a link to sign in.`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SignInCardProps>;

export const SignInCard = factory<SignInCardFactory>((_props) => {
	"use memo";

	const props = useProps("SignInCard", defaultProps, _props);
	const {
		title,
		description,
		methods,
		defaultEmail,
		onSubmit,
		providers,
		onProvider,
		forgotPasswordHref,
		signUpHref,
		error,
		resendCooldown,
		emailLabel,
		emailPlaceholder,
		invalidEmailMessage,
		passwordLabel,
		missingPasswordMessage,
		submitLabel,
		sendLinkLabel,
		usePasswordLabel,
		useLinkLabel,
		forgotPasswordLabel,
		signUpLabel,
		providerLabel,
		orLabel,
		sentTitle,
		sentDescription,
		resendLabel,
		resendCountdownLabel,
		resentMessage,
		backLabel,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		children,
		...others
	} = props;

	const getStyles = useStyles<SignInCardFactory>({
		name: "SignInCard",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [chosen, setChosen] = useState<SignInMethod | null>(null);
	const [email, setEmail] = useState(defaultEmail ?? "");
	const [password, setPassword] = useState("");
	const [submitted, setSubmitted] = useState(false);
	const [sentTo, setSentTo] = useState<string | null>(null);

	const emailInput = useRef<HTMLInputElement>(null);
	const passwordInput = useRef<HTMLInputElement>(null);

	const { linkComponent: Link } = useBlocksSettings();
	const action = useAsyncAction<string>(errorMessage);
	const provider = action.pending ? action.key : undefined;
	const submitting = action.pending && provider === undefined;
	const redirecting = provider !== undefined;

	const method = chosen !== null && methods.includes(chosen) ? chosen : (methods[0] ?? "password");
	const other = methods.find((candidate) => candidate !== method);
	const failure = <AuthError getStyles={getStyles} failure={action.failure ?? error} />;
	const pending = action.pending;

	if (sentTo !== null) {
		return (
			<CheckEmailStep
				selector="SignInCard"
				card={props}
				email={sentTo}
				onResend={() => onSubmit?.({ method: "link", email: sentTo })}
				onBack={() => {
					flushSync(() => setSentTo(null));
					emailInput.current?.focus();
				}}
			/>
		);
	}

	const findProblem = () => {
		if (!isEmail(email)) {
			return "email";
		}

		return method === "password" && password === "" ? "password" : null;
	};

	const problem = submitted ? findProblem() : null;

	const submit = () => {
		if (!onSubmit) {
			return;
		}

		const found = findProblem();

		setSubmitted(true);

		if (found) {
			(found === "email" ? emailInput : passwordInput).current?.focus();

			return;
		}

		const values = { method, email: email.trim(), password: method === "password" ? password : undefined };

		action.run(async () => {
			await onSubmit(values);

			if (values.method === "link") {
				setSentTo(values.email);
			}
		});
	};

	return (
		<AuthCard getStyles={getStyles} title={title} description={description} onSubmit={submit} {...others}>
			{providers && onProvider && (
				<ProviderButtons
					providers={providers}
					label={providerLabel}
					pending={provider}
					disabled={submitting}
					onPick={(picked) => action.run(() => onProvider(picked), picked)}
				/>
			)}

			{!onSubmit && failure}

			{providers && onProvider && onSubmit && <Divider label={orLabel} labelPosition="center" />}

			{onSubmit && (
				<>
					<TextInput
						ref={emailInput}
						label={emailLabel}
						placeholder={emailPlaceholder}
						type="email"
						autoComplete="email"
						value={email}
						onChange={(event) => setEmail(event.currentTarget.value)}
						error={problem === "email" && invalidEmailMessage}
					/>

					{method === "password" && (
						<PasswordInput
							ref={passwordInput}
							label={passwordLabel}
							autoComplete="current-password"
							value={password}
							onChange={(event) => setPassword(event.currentTarget.value)}
							error={problem === "password" && missingPasswordMessage}
							styles={
								forgotPasswordHref
									? {
											root: { display: "grid", gridTemplateColumns: "1fr auto", alignItems: "baseline" },
											wrapper: { gridColumn: "1 / -1" },
											error: { gridColumn: "1 / -1" },
										}
									: undefined
							}
							inputContainer={(input) => (
								<>
									{input}
									{forgotPasswordHref && (
										<Anchor
											size="sm"
											style={{ gridRow: 1, gridColumn: 2 }}
											renderRoot={(root) => <Link {...root} href={forgotPasswordHref} />}
										>
											{forgotPasswordLabel}
										</Anchor>
									)}
								</>
							)}
						/>
					)}

					{children}

					<Button
						variant="filled"
						type="submit"
						fullWidth
						loading={submitting}
						disabled={redirecting}
						leftSection={method === "link" ? <IconMail size="1em" aria-hidden /> : undefined}
					>
						{method === "link" ? sendLinkLabel : submitLabel}
					</Button>

					{failure}

					{other && (
						<Stack gap="xs" align="center">
							<Anchor component="button" type="button" size="sm" disabled={pending} onClick={() => setChosen(other)}>
								{other === "link" ? useLinkLabel : usePasswordLabel}
							</Anchor>
						</Stack>
					)}
				</>
			)}

			{signUpHref && (
				<Anchor size="sm" ta="center" renderRoot={(root) => <Link {...root} href={signUpHref} />}>
					{signUpLabel}
				</Anchor>
			)}
		</AuthCard>
	);
});

SignInCard.displayName = "mantine-saas-kit/SignInCard";
