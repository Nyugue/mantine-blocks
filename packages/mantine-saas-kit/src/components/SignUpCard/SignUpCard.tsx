import {
	Anchor,
	type BoxProps,
	Button,
	Divider,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	Text,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { isEmail, useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import { AuthCard } from "../../shared/AuthCard";
import type { PasswordRule } from "../../shared/passwordRules";
import { ProviderButtons, type SignInProvider } from "../../shared/signInProviders";
import { NewPasswordInput } from "../NewPasswordInput/NewPasswordInput";

export interface SignUpValues {
	/** Without `withName={false}` */
	name?: string;
	email: string;
	password: string;
}

export type SignUpCardStylesNames = "root" | "inner" | "header" | "title" | "description" | "terms" | "error";

export interface SignUpCardProps
	extends BoxProps,
		StylesApiProps<SignUpCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
	/** Creates the account. It may be async: the button stays pending and the card shows the error if it throws. Without it, the card shows only its `providers`. */
	onSubmit?: (values: SignUpValues) => unknown;
	/** Listed under the password, which must meet them all, such as `passwordRules.minLength(12)` */
	passwordRules?: PasswordRule[];
	/** Asks for a name @default true */
	withName?: boolean;
	/** The email the field starts with, such as the one an invitation went to */
	defaultEmail?: string;
	/** Services to sign up with, such as Google or a company's single sign-on, each a button above the fields */
	providers?: SignInProvider[];
	/** Signs up with the picked provider's `value`. It may be async like `onSubmit`, such as while it redirects. */
	onProvider?: (provider: string) => unknown;
	/** Shows a link to sign in, through the provider's `linkComponent` */
	signInHref?: string;
	/** Under the button, such as links to the terms and the privacy policy */
	terms?: ReactNode;
	/** An error from elsewhere, such as a provider's sign-up that failed */
	error?: ReactNode;
	/** @default "Create your account" */
	title?: ReactNode;
	description?: ReactNode;
	/** @default "Name" */
	nameLabel?: string;
	/** @default "Enter your name" */
	missingNameMessage?: ReactNode;
	/** @default "Work email" */
	emailLabel?: string;
	/** @default "name@company.com" */
	emailPlaceholder?: string;
	/** @default "Enter an email address like name@company.com" */
	invalidEmailMessage?: ReactNode;
	/** @default "Password" */
	passwordLabel?: string;
	/** Shown when the password misses a rule @default "Choose a password that meets every rule" */
	weakPasswordMessage?: ReactNode;
	/** @default "Create account" */
	submitLabel?: string;
	/** @default "I already have an account" */
	signInLabel?: string;
	/** A provider's button @default (label) => `Continue with ${label}` */
	providerLabel?: (label: string) => string;
	/** Between the providers and the fields @default "or" */
	orLabel?: string;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type SignUpCardFactory = Factory<{
	props: SignUpCardProps;
	ref: HTMLFormElement;
	stylesNames: SignUpCardStylesNames;
}>;

const noRules: PasswordRule[] = [];

const defaultProps = {
	passwordRules: noRules,
	withName: true,
	title: "Create your account",
	nameLabel: "Name",
	missingNameMessage: "Enter your name",
	emailLabel: "Work email",
	emailPlaceholder: "name@company.com",
	invalidEmailMessage: "Enter an email address like name@company.com",
	passwordLabel: "Password",
	weakPasswordMessage: "Choose a password that meets every rule",
	submitLabel: "Create account",
	signInLabel: "I already have an account",
	providerLabel: (label: string) => `Continue with ${label}`,
	orLabel: "or",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SignUpCardProps>;

type Problem = "name" | "email" | "password";

export const SignUpCard = factory<SignUpCardFactory>((_props) => {
	"use memo";

	const props = useProps("SignUpCard", defaultProps, _props);
	const {
		onSubmit,
		passwordRules,
		withName,
		defaultEmail,
		providers,
		onProvider,
		signInHref,
		terms,
		error,
		title,
		description,
		nameLabel,
		missingNameMessage,
		emailLabel,
		emailPlaceholder,
		invalidEmailMessage,
		passwordLabel,
		weakPasswordMessage,
		submitLabel,
		signInLabel,
		providerLabel,
		orLabel,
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

	const getStyles = useStyles<SignUpCardFactory>({
		name: "SignUpCard",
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

	const [name, setName] = useState("");
	const [email, setEmail] = useState(defaultEmail ?? "");
	const [password, setPassword] = useState("");
	const [problems, setProblems] = useState<Problem[]>([]);
	const nameInput = useRef<HTMLInputElement>(null);
	const emailInput = useRef<HTMLInputElement>(null);
	const passwordInput = useRef<HTMLInputElement>(null);

	const failure = action.failure ?? error;

	const submit = () => {
		if (!onSubmit) return;

		const found: Problem[] = [];
		if (withName && name.trim() === "") found.push("name");
		if (!isEmail(email)) found.push("email");
		if (!passwordRules.every((rule) => rule.test(password))) found.push("password");

		setProblems(found);
		const [first] = found;
		if (first) {
			({ name: nameInput, email: emailInput, password: passwordInput })[first].current?.focus();
			return;
		}

		action.run(() => onSubmit({ name: withName ? name.trim() : undefined, email: email.trim(), password }));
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
					{withName && (
						<TextInput
							ref={nameInput}
							label={nameLabel}
							autoComplete="name"
							value={name}
							onChange={(event) => setName(event.currentTarget.value)}
							error={problems.includes("name") && missingNameMessage}
						/>
					)}

					<TextInput
						ref={emailInput}
						label={emailLabel}
						placeholder={emailPlaceholder}
						type="email"
						autoComplete="email"
						value={email}
						onChange={(event) => setEmail(event.currentTarget.value)}
						error={problems.includes("email") && invalidEmailMessage}
					/>

					<NewPasswordInput
						ref={passwordInput}
						label={passwordLabel}
						rules={passwordRules}
						value={password}
						onChange={(event) => setPassword(event.currentTarget.value)}
						error={problems.includes("password") && weakPasswordMessage}
					/>

					<Button type="submit" fullWidth loading={submitting} disabled={redirecting}>
						{submitLabel}
					</Button>
				</>
			)}

			{terms && (
				<Text size="xs" c="dimmed" ta="center" {...getStyles("terms")}>
					{terms}
				</Text>
			)}

			{signInHref && (
				<Anchor size="sm" ta="center" renderRoot={(root) => <Link {...root} href={signInHref} />}>
					{signInLabel}
				</Anchor>
			)}
		</AuthCard>
	);
});

SignUpCard.displayName = "mantine-saas-kit/SignUpCard";
