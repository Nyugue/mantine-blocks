import {
	Alert,
	Anchor,
	type BoxProps,
	Button,
	type ElementProps,
	extractStyleProps,
	type Factory,
	factory,
	Paper,
	Stack,
	type StylesApiProps,
	Text,
	TextInput,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import { isEmail, useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useRef, useState } from "react";
import { CheckEmailCard, type CheckEmailCardProps } from "../CheckEmailCard/CheckEmailCard";

export type ForgotPasswordCardStylesNames = "root" | "inner" | "header" | "title" | "description";

export interface ForgotPasswordCardProps
	extends BoxProps,
		StylesApiProps<ForgotPasswordCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
	/** Sends the reset link. It may be async: the button stays pending and the card shows the error if it throws. Once it resolves, the card asks to check the email. */
	onSubmit: (email: string) => unknown;
	/** The email the field starts with, such as the one typed on the sign-in page */
	defaultEmail?: string;
	/** Shows a link back to sign in, through the provider's `linkComponent` */
	signInHref?: string;
	/** Seconds before the link can be sent again, once sent @default 30 */
	resendCooldown?: number;
	/** @default "Reset your password" */
	title?: ReactNode;
	/** @default "Enter your email and we'll send you a link to choose a new password." */
	description?: ReactNode;
	/** @default "Email" */
	emailLabel?: string;
	/** @default "name@company.com" */
	emailPlaceholder?: string;
	/** @default "Enter an email address like name@company.com" */
	invalidEmailMessage?: ReactNode;
	/** @default "Send the link" */
	submitLabel?: string;
	/** @default "Back to sign in" */
	signInLabel?: string;
	/** Title once the link is sent @default "Check your email" */
	sentTitle?: ReactNode;
	/** Description once the link is sent @default (email) => `If an account uses ${email}, we sent it a link to choose a new password.` */
	sentDescription?: (email: string) => ReactNode;
	/** Shown when `onSubmit` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ForgotPasswordCardFactory = Factory<{
	props: ForgotPasswordCardProps;
	ref: HTMLFormElement;
	stylesNames: ForgotPasswordCardStylesNames;
}>;

const defaultProps = {
	resendCooldown: 30,
	title: "Reset your password",
	description: "Enter your email and we'll send you a link to choose a new password.",
	emailLabel: "Email",
	emailPlaceholder: "name@company.com",
	invalidEmailMessage: "Enter an email address like name@company.com",
	submitLabel: "Send the link",
	signInLabel: "Back to sign in",
	sentTitle: "Check your email",
	sentDescription: (email: string) => `If an account uses ${email}, we sent it a link to choose a new password.`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ForgotPasswordCardProps>;

const focus = (node: HTMLElement | null) => node?.focus();

export const ForgotPasswordCard = factory<ForgotPasswordCardFactory>((_props) => {
	"use memo";

	const props = useProps("ForgotPasswordCard", defaultProps, _props);
	const {
		onSubmit,
		defaultEmail,
		signInHref,
		resendCooldown,
		title,
		description,
		emailLabel,
		emailPlaceholder,
		invalidEmailMessage,
		submitLabel,
		signInLabel,
		sentTitle,
		sentDescription,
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

	const getStyles = useStyles<ForgotPasswordCardFactory>({
		name: "ForgotPasswordCard",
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
	const [email, setEmail] = useState(defaultEmail ?? "");
	const [invalidEmail, setInvalidEmail] = useState(false);
	const [sentTo, setSentTo] = useState<string | null>(null);
	const emailInput = useRef<HTMLInputElement>(null);

	if (sentTo !== null) {
		const { styleProps } = extractStyleProps(others);

		return (
			<CheckEmailCard
				ref={focus}
				tabIndex={-1}
				email={sentTo}
				onResend={() => onSubmit(sentTo)}
				resendCooldown={resendCooldown}
				signInHref={signInHref}
				signInLabel={signInLabel}
				title={sentTitle}
				description={sentDescription}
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
		if (!isEmail(email)) {
			setInvalidEmail(true);
			emailInput.current?.focus();
			return;
		}

		const address = email.trim();
		setInvalidEmail(false);
		submission.run(async () => {
			await onSubmit(address);
			setSentTo(address);
		});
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

				<Button type="submit" fullWidth loading={submission.pending}>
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

ForgotPasswordCard.displayName = "mantine-saas-kit/ForgotPasswordCard";
