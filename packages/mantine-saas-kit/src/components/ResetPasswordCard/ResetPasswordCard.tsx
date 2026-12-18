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
import { notifications, useAsyncAction, useBlocksSettings, useNotificationsStore } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import { AuthCard } from "../../shared/AuthCard";
import type { PasswordRule } from "../../shared/passwordRules";
import { NewPasswordInput } from "../NewPasswordInput/NewPasswordInput";

export type ResetPasswordCardStylesNames = "root" | "inner" | "header" | "title" | "description" | "error";

export interface ResetPasswordCardProps
	extends BoxProps,
		StylesApiProps<ResetPasswordCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
	/** Shown after the password field and before the button */
	children?: ReactNode;
	/** Saves the new password. It may be async: the button stays pending and the card shows the error if it throws. */
	onSubmit: (password: string) => unknown;
	/** Listed under the password, which must meet them all, such as `passwordRules.minLength(12)` */
	passwordRules?: PasswordRule[];
	/** The account's email, which password managers save with the new password */
	email?: string;
	/** Shows a link back to sign in, through the provider's `linkComponent` */
	signInHref?: string;
	/** @default "Choose a new password" */
	title?: ReactNode;
	description?: ReactNode;
	/** @default "New password" */
	passwordLabel?: string;
	/** Shown when the password misses a rule @default "Choose a password that meets every rule" */
	weakPasswordMessage?: ReactNode;
	/** @default "Save the password" */
	submitLabel?: string;
	/** @default "Back to sign in" */
	signInLabel?: string;
	/** Toast once the password is saved @default "Your password is changed." */
	successMessage?: ReactNode;
	/** Shown when `onSubmit` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ResetPasswordCardFactory = Factory<{
	props: ResetPasswordCardProps;
	ref: HTMLFormElement;
	stylesNames: ResetPasswordCardStylesNames;
}>;

const noRules: PasswordRule[] = [];

const defaultProps = {
	passwordRules: noRules,
	title: "Choose a new password",
	passwordLabel: "New password",
	weakPasswordMessage: "Choose a password that meets every rule",
	submitLabel: "Save the password",
	signInLabel: "Back to sign in",
	successMessage: "Your password is changed.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ResetPasswordCardProps>;

export const ResetPasswordCard = factory<ResetPasswordCardFactory>((_props) => {
	"use memo";

	const props = useProps("ResetPasswordCard", defaultProps, _props);
	const {
		onSubmit,
		passwordRules,
		email,
		signInHref,
		title,
		description,
		passwordLabel,
		weakPasswordMessage,
		submitLabel,
		signInLabel,
		successMessage,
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

	const getStyles = useStyles<ResetPasswordCardFactory>({
		name: "ResetPasswordCard",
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

	const toasts = useNotificationsStore();
	const { linkComponent: Link } = useBlocksSettings();
	const submission = useAsyncAction(errorMessage);

	const strong = password !== "" && passwordRules.every((rule) => rule.test(password));
	const weak = submitted && !strong;

	const submit = () => {
		setSubmitted(true);

		if (!strong) {
			passwordInput.current?.focus();

			return;
		}

		submission.run(async () => {
			await onSubmit(password);

			if (successMessage) {
				notifications.show({ color: "success", message: successMessage }, toasts);
			}
		});
	};

	return (
		<AuthCard
			getStyles={getStyles}
			title={title}
			description={description}
			failure={submission.failure}
			onSubmit={submit}
			{...others}
		>
			{email !== undefined && <input hidden readOnly name="username" autoComplete="username" value={email} />}

			<NewPasswordInput
				ref={passwordInput}
				label={passwordLabel}
				rules={passwordRules}
				value={password}
				onChange={(event) => setPassword(event.currentTarget.value)}
				error={weak && weakPasswordMessage}
			/>

			{children}

			<Button type="submit" fullWidth loading={submission.pending}>
				{submitLabel}
			</Button>

			{signInHref && (
				<Anchor size="sm" ta="center" renderRoot={(root) => <Link {...root} href={signInHref} />}>
					{signInLabel}
				</Anchor>
			)}
		</AuthCard>
	);
});

ResetPasswordCard.displayName = "mantine-saas-kit/ResetPasswordCard";
