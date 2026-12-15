import {
	Anchor,
	type BoxProps,
	Button,
	Divider,
	type ElementProps,
	extractStyleProps,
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
import { AuthCard } from "../../shared/AuthCard";
import { ProviderButtons, type SignInProvider } from "../../shared/signInProviders";
import { CheckEmailCard, type CheckEmailCardProps } from "../CheckEmailCard/CheckEmailCard";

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
	resendCooldown: 30,
	emailLabel: "Email",
	emailPlaceholder: "name@company.com",
	invalidEmailMessage: "Enter an email address like name@company.com",
	passwordLabel: "Password",
	submitLabel: "Sign in",
	sendLinkLabel: "Email me a sign-in link",
	usePasswordLabel: "Use a password instead",
	useLinkLabel: "Email me a link instead",
	forgotPasswordLabel: "Forgot password?",
	signUpLabel: "Create an account",
	providerLabel: (label: string) => `Continue with ${label}`,
	orLabel: "or",
	sentTitle: "Check your email",
	sentDescription: (email: string) => `If an account uses ${email}, we sent it a link to sign in.`,
	resendLabel: "Resend the email",
	resendCountdownLabel: (_seconds: number, formattedSeconds: string) => `Resend in ${formattedSeconds}s`,
	resentMessage: "We sent the email again.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SignInCardProps>;

const focus = (node: HTMLElement | null) => node?.focus();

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
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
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

	const { linkComponent: Link } = useBlocksSettings();
	const action = useAsyncAction<string>(errorMessage);
	const provider = action.pending ? action.key : undefined;
	const submitting = action.pending && provider === undefined;
	const redirecting = provider !== undefined;

	const [chosen, setChosen] = useState<SignInMethod | null>(null);
	const [email, setEmail] = useState(defaultEmail ?? "");
	const [password, setPassword] = useState("");
	const [problem, setProblem] = useState<"email" | "password" | null>(null);
	const [sentTo, setSentTo] = useState<string | null>(null);
	const emailInput = useRef<HTMLInputElement>(null);
	const passwordInput = useRef<HTMLInputElement>(null);

	const method = chosen !== null && methods.includes(chosen) ? chosen : (methods[0] ?? "password");
	const other = methods.find((candidate) => candidate !== method);
	const failure = action.failure ?? error;
	const pending = action.pending;

	if (sentTo !== null) {
		const { styleProps } = extractStyleProps(others);

		return (
			<CheckEmailCard
				__staticSelector="SignInCard"
				ref={focus}
				tabIndex={-1}
				email={sentTo}
				onResend={() => onSubmit?.({ method: "link", email: sentTo })}
				resendCooldown={resendCooldown}
				title={sentTitle}
				description={sentDescription}
				resendLabel={resendLabel}
				resendCountdownLabel={resendCountdownLabel}
				resentMessage={resentMessage}
				errorMessage={errorMessage}
				className={className}
				style={style}
				classNames={classNames as CheckEmailCardProps["classNames"]}
				styles={styles as CheckEmailCardProps["styles"]}
				unstyled={unstyled}
				attributes={attributes as CheckEmailCardProps["attributes"]}
				{...styleProps}
			/>
		);
	}

	const submit = () => {
		if (!onSubmit) return;

		const found = !isEmail(email) ? "email" : method === "password" && password === "" ? "password" : null;

		setProblem(found);
		if (found) {
			(found === "email" ? emailInput : passwordInput).current?.focus();
			return;
		}

		const values = { method, email: email.trim(), password: method === "password" ? password : undefined };
		action.run(async () => {
			await onSubmit(values);
			if (values.method === "link") setSentTo(values.email);
		});
	};

	return (
		<AuthCard
			getStyles={getStyles}
			title={title}
			description={description}
			failure={failure}
			onSubmit={submit}
			{...others}
		>
			{providers && onProvider && (
				<ProviderButtons
					providers={providers}
					label={providerLabel}
					pending={provider}
					disabled={submitting}
					onPick={(picked) => action.run(() => onProvider(picked), picked)}
				/>
			)}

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
							error={problem === "password"}
						/>
					)}

					<Button
						type="submit"
						fullWidth
						loading={submitting}
						disabled={redirecting}
						leftSection={method === "link" ? <IconMail size="1em" aria-hidden /> : undefined}
					>
						{method === "link" ? sendLinkLabel : submitLabel}
					</Button>

					{(other || (method === "password" && forgotPasswordHref)) && (
						<Stack gap="xs" align="center">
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
