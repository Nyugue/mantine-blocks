import {
	Alert,
	Anchor,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Paper,
	Stack,
	type StylesApiProps,
	Text,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import { useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import type { PasswordRule } from "../../shared/passwordRules";
import { NewPasswordInput } from "../NewPasswordInput/NewPasswordInput";

export type ResetPasswordCardStylesNames = "root" | "inner" | "header" | "title" | "description";

export interface ResetPasswordCardProps
	extends BoxProps,
		StylesApiProps<ResetPasswordCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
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

	const { linkComponent: Link } = useBlocksSettings();
	const submission = useAsyncAction(errorMessage);
	const [password, setPassword] = useState("");
	const [weak, setWeak] = useState(false);
	const passwordInput = useRef<HTMLInputElement>(null);

	const submit = () => {
		if (!passwordRules.every((rule) => rule.test(password))) {
			setWeak(true);
			passwordInput.current?.focus();
			return;
		}

		setWeak(false);
		submission.run(() => onSubmit(password));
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

				{submission.failure && (
					<Alert color="danger" variant="light" role="alert">
						{submission.failure}
					</Alert>
				)}

				{email !== undefined && <input hidden readOnly name="username" autoComplete="username" value={email} />}

				<NewPasswordInput
					ref={passwordInput}
					label={passwordLabel}
					rules={passwordRules}
					value={password}
					onChange={(event) => setPassword(event.currentTarget.value)}
					error={weak && weakPasswordMessage}
				/>

				<Button type="submit" fullWidth loading={submission.pending} disabled={password === ""}>
					{submitLabel}
				</Button>

				{signInHref && (
					<Anchor size="sm" ta="center" renderRoot={(root) => <Link {...root} href={signInHref} />}>
						{signInLabel}
					</Anchor>
				)}
			</Stack>
		</Paper>
	);
});

ResetPasswordCard.displayName = "mantine-saas-kit/ResetPasswordCard";
