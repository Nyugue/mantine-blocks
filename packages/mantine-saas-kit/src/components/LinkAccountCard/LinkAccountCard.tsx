import {
	Anchor,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import { AuthCard } from "../../shared/AuthCard";
import { CurrentPasswordInput } from "../../shared/CurrentPasswordInput";
import type { SignInProvider } from "../../shared/signInProviders";

export interface LinkAccountValues {
	password: string;
}

export type LinkAccountCardStylesNames = "root" | "inner" | "header" | "title" | "description" | "error";

export interface LinkAccountCardProps
	extends BoxProps,
		StylesApiProps<LinkAccountCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
	/** Shown after the password field and before the button */
	children?: ReactNode;
	/** The service the user just signed in with, as `SignInCard` takes it */
	provider: SignInProvider;
	/** The email of the account that already exists, which the provider's account shares */
	email: string;
	/** Checks the password, then links the provider to the account. It may be async: the button stays pending and the card shows the error if it throws. */
	onSubmit: (values: LinkAccountValues) => unknown;
	/** Shows a link to reset the password, through the provider's `linkComponent` */
	forgotPasswordHref?: string;
	/** Shows a link back to sign in, for another account, through the provider's `linkComponent` */
	signInHref?: string;
	/** @default (provider) => `Link ${provider} to your account` */
	title?: (provider: string) => ReactNode;
	/** @default (provider, email) => `An account already exists for ${email}. Enter its password to sign in with ${provider} from now on.` */
	description?: (provider: string, email: string) => ReactNode;
	/** @default "Password" */
	passwordLabel?: string;
	/** @default "Enter your password" */
	missingPasswordMessage?: ReactNode;
	/** @default "Forgot password?" */
	forgotPasswordLabel?: string;
	/** @default "Link the accounts" */
	submitLabel?: string;
	/** @default "Use another account" */
	signInLabel?: string;
	/** Shown when `onSubmit` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type LinkAccountCardFactory = Factory<{
	props: LinkAccountCardProps;
	ref: HTMLFormElement;
	stylesNames: LinkAccountCardStylesNames;
}>;

const defaultProps = {
	title: (provider: string) => `Link ${provider} to your account`,
	description: (provider: string, email: string) =>
		`An account already exists for ${email}. Enter its password to sign in with ${provider} from now on.`,
	passwordLabel: "Password",
	missingPasswordMessage: "Enter your password",
	forgotPasswordLabel: "Forgot password?",
	submitLabel: "Link the accounts",
	signInLabel: "Use another account",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<LinkAccountCardProps>;

export const LinkAccountCard = factory<LinkAccountCardFactory>((_props) => {
	"use memo";

	const props = useProps("LinkAccountCard", defaultProps, _props);
	const {
		provider,
		email,
		onSubmit,
		forgotPasswordHref,
		signInHref,
		title,
		description,
		passwordLabel,
		missingPasswordMessage,
		forgotPasswordLabel,
		submitLabel,
		signInLabel,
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

	const getStyles = useStyles<LinkAccountCardFactory>({
		name: "LinkAccountCard",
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

	const [password, setPassword] = useState("");
	const [submitted, setSubmitted] = useState(false);

	const passwordInput = useRef<HTMLInputElement>(null);

	const { linkComponent: Link } = useBlocksSettings();
	const submission = useAsyncAction(errorMessage);

	const submit = () => {
		setSubmitted(true);

		if (password === "") {
			return passwordInput.current?.focus();
		}

		submission.run(() => onSubmit({ password }));
	};

	return (
		<AuthCard
			getStyles={getStyles}
			title={title(provider.label)}
			description={description(provider.label, email)}
			failure={submission.failure}
			onSubmit={submit}
			{...others}
		>
			<input hidden readOnly name="username" autoComplete="username" value={email} />

			<CurrentPasswordInput
				ref={passwordInput}
				label={passwordLabel}
				value={password}
				onChange={(event) => setPassword(event.currentTarget.value)}
				error={submitted && password === "" && missingPasswordMessage}
				forgotPasswordHref={forgotPasswordHref}
				forgotPasswordLabel={forgotPasswordLabel}
			/>

			{children}

			<Button variant="filled" type="submit" fullWidth leftSection={provider.icon} loading={submission.pending}>
				{submitLabel}
			</Button>

			{signInHref && (
				<Anchor ta="center" renderRoot={(root) => <Link {...root} href={signInHref} />}>
					{signInLabel}
				</Anchor>
			)}
		</AuthCard>
	);
});

LinkAccountCard.displayName = "mantine-saas-kit/LinkAccountCard";
