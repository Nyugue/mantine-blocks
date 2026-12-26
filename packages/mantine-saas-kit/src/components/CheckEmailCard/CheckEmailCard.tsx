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
	ThemeIcon,
	Title,
	useProps,
	useStyles,
} from "@mantine/core";
import { useCountdown } from "@mantine/hooks";
import { IconMail } from "@tabler/icons-react";
import { formatNumber, useAsyncAction, useBlocksSettings, useFormatSettings } from "mantine-blocks";
import { type ReactNode, useId, useState } from "react";
import { pageCardProps } from "../../shared/AuthCard";

export type CheckEmailCardStylesNames =
	| "root"
	| "inner"
	| "icon"
	| "header"
	| "title"
	| "description"
	| "error"
	| "resent";

export interface CheckEmailCardProps
	extends BoxProps,
		StylesApiProps<CheckEmailCardFactory>,
		ElementProps<"div", "title"> {
	/** Where the email went */
	email: string;
	/** Sends the email again, and may be async: the button stays pending and the card shows the error if it throws. Without it, there's no resend button. */
	onResend?: () => unknown;
	/** Seconds before the email can be sent again, counted from when the card shows and from each resend @default 30 */
	resendCooldown?: number;
	/** Shows a link back to sign in, through the provider's `linkComponent` */
	signInHref?: string;
	/** Shows a button back to the form the email was typed in, such as to fix the address */
	onBack?: () => void;
	/** @default "Check your email" */
	title?: ReactNode;
	/** @default (email) => `We sent an email to ${email}. Open the link in it to continue.` */
	description?: (email: string) => ReactNode;
	/** @default "Resend the email" */
	resendLabel?: string;
	/** The resend button during the cooldown @default (seconds, formattedSeconds) => `Resend in ${formattedSeconds}s` */
	resendCountdownLabel?: (seconds: number, formattedSeconds: string) => string;
	/** Shown once the email went again @default "We sent the email again." */
	resentMessage?: ReactNode;
	/** @default "Back to sign in" */
	signInLabel?: string;
	/** @default "Use a different email" */
	backLabel?: string;
	/** Shown when `onResend` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	__staticSelector?: string;
}

export type CheckEmailCardFactory = Factory<{
	props: CheckEmailCardProps;
	ref: HTMLDivElement;
	stylesNames: CheckEmailCardStylesNames;
}>;

const defaultProps = {
	backLabel: "Use a different email",
	resendCooldown: 30,
	title: "Check your email",
	description: (email: string) => `We sent an email to ${email}. Open the link in it to continue.`,
	resendLabel: "Resend the email",
	resendCountdownLabel: (_seconds: number, formattedSeconds: string) => `Resend in ${formattedSeconds}s`,
	resentMessage: "We sent the email again.",
	signInLabel: "Back to sign in",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<CheckEmailCardProps>;

export const CheckEmailCard = factory<CheckEmailCardFactory>((_props) => {
	"use memo";

	const props = useProps("CheckEmailCard", defaultProps, _props);
	const {
		email,
		onResend,
		resendCooldown,
		signInHref,
		title,
		description,
		resendLabel,
		resendCountdownLabel,
		resentMessage,
		signInLabel,
		onBack,
		backLabel,
		errorMessage,
		__staticSelector,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<CheckEmailCardFactory>({
		name: ["CheckEmailCard", __staticSelector],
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

	const [resent, setResent] = useState(false);

	const id = useId();

	const { linkComponent: Link } = useBlocksSettings();
	const [{ locale }] = useFormatSettings();
	const cooldown = useCountdown({ countStart: resendCooldown * 1000, autoStart: true });
	const resend = useAsyncAction(errorMessage);

	const seconds = Math.ceil(cooldown.count / 1000);

	const resendNow = () =>
		resend.run(async () => {
			setResent(false);
			await onResend?.();
			setResent(true);
			cooldown.start();
		});

	return (
		<Paper
			component="section"
			{...pageCardProps}
			aria-labelledby={`${id}-title`}
			aria-describedby={`${id}-description`}
			{...getStyles("root")}
			{...others}
		>
			<Stack gap="md" {...getStyles("inner")}>
				<ThemeIcon size="display" radius="xl" variant="light" {...getStyles("icon")}>
					<IconMail aria-hidden />
				</ThemeIcon>

				<div {...getStyles("header")}>
					<Title id={`${id}-title`} order={1} size="display" {...getStyles("title")}>
						{title}
					</Title>
					<Text id={`${id}-description`} c="dimmed" mt="xs" {...getStyles("description")}>
						{description(email)}
					</Text>
				</div>

				{resend.failure && (
					<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
						{resend.failure}
					</Alert>
				)}

				{resent && !resend.pending && (
					<Alert color="success" variant="light" role="status" {...getStyles("resent")}>
						{resentMessage}
					</Alert>
				)}

				{onResend && (
					<Button fullWidth loading={resend.pending} disabled={cooldown.running} onClick={resendNow}>
						{cooldown.running ? resendCountdownLabel(seconds, formatNumber(seconds, { locale })) : resendLabel}
					</Button>
				)}

				{onBack && (
					<Anchor component="button" type="button" ta="center" onClick={onBack}>
						{backLabel}
					</Anchor>
				)}

				{signInHref && (
					<Anchor ta="center" renderRoot={(root) => <Link {...root} href={signInHref} />}>
						{signInLabel}
					</Anchor>
				)}
			</Stack>
		</Paper>
	);
});

CheckEmailCard.displayName = "mantine-saas-kit/CheckEmailCard";
