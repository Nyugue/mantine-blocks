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
	type StylesApiProps,
	Text,
	TextInput,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconMail } from "@tabler/icons-react";
import { isEmail, useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import { ProviderButtons, type SignInProvider } from "../../shared/signInProviders";

export type SignInMethod = "password" | "link";

export interface SignInValues {
	method: SignInMethod;
	email: string;
	/** With the password method */
	password?: string;
}

export type SignInCardStylesNames = "root" | "inner" | "header" | "title" | "description";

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
	/** Signs in, or sends the link. It may be async: the button stays pending and the card shows the error if it throws. */
	onSubmit: (values: SignInValues) => unknown;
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
	submitLabel: "Sign in",
	sendLinkLabel: "Email me a sign-in link",
	usePasswordLabel: "Use a password instead",
	useLinkLabel: "Email me a link instead",
	forgotPasswordLabel: "Forgot password?",
	signUpLabel: "Create an account",
	providerLabel: (label: string) => `Continue with ${label}`,
	orLabel: "or",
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
	const submission = useAsyncAction(errorMessage);
	const external = useAsyncAction(errorMessage);

	const [chosen, setChosen] = useState<SignInMethod | null>(null);
	const [email, setEmail] = useState(defaultEmail ?? "");
	const [password, setPassword] = useState("");
	const [invalidEmail, setInvalidEmail] = useState(false);
	const emailInput = useRef<HTMLInputElement>(null);

	const method = chosen !== null && methods.includes(chosen) ? chosen : (methods[0] ?? "password");
	const other = methods.find((candidate) => candidate !== method);
	const failure = external.failure ?? submission.failure ?? error;
	const pending = submission.pending || external.pending;

	const submit = () => {
		if (!isEmail(email)) {
			setInvalidEmail(true);
			emailInput.current?.focus();
			return;
		}

		setInvalidEmail(false);
		external.clearFailure();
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
			{...getStyles("root")}
			{...others}
		>
			<Stack gap="md" {...getStyles("inner")}>
				<div {...getStyles("header")}>
					<Title order={1} size="h3" {...getStyles("title")}>
						{title}
					</Title>
					{description && (
						<Text size="sm" c="dimmed" mt={4} {...getStyles("description")}>
							{description}
						</Text>
					)}
				</div>

				{failure && (
					<Alert color="danger" variant="light" role="alert">
						{failure}
					</Alert>
				)}

				{providers && onProvider && (
					<>
						<ProviderButtons
							providers={providers}
							label={providerLabel}
							pending={external.pending}
							disabled={submission.pending}
							onPick={(provider) => {
								submission.clearFailure();
								external.run(() => onProvider(provider));
							}}
						/>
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
					loading={submission.pending}
					disabled={external.pending || (method === "password" && password === "")}
					leftSection={method === "link" ? <IconMail size="1em" aria-hidden /> : undefined}
				>
					{method === "link" ? sendLinkLabel : submitLabel}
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

SignInCard.displayName = "mantine-saas-kit/SignInCard";
