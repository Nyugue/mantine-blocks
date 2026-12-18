import {
	Anchor,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Stack,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useState } from "react";
import { AuthCard } from "../../shared/AuthCard";
import { OneTimeCodeInput, useOneTimeCode } from "../../shared/oneTimeCode";

export type MfaMethod = "totp" | "recovery";

export interface MfaChallengeCardValues {
	method: MfaMethod;
	code: string;
}

export type MfaChallengeCardStylesNames = "root" | "inner" | "header" | "title" | "description" | "error";

export interface MfaChallengeCardProps
	extends BoxProps,
		StylesApiProps<MfaChallengeCardFactory>,
		ElementProps<"form", "onSubmit" | "title"> {
	/** Shown after the code and before the button, such as a "trust this device" checkbox, whose state the app holds */
	children?: ReactNode;
	/** Checks the code from the authenticator app, or a recovery code. It may be async: the card stays pending and shows the error if it throws. */
	onSubmit: (values: MfaChallengeCardValues) => unknown;
	/** Shows a link back to sign in, through the provider's `linkComponent` */
	signInHref?: string;
	/** @default 6 */
	codeLength?: number;
	/** @default "Two-factor authentication" */
	title?: ReactNode;
	/** Under the title, with the app's code @default "Enter the code from your authenticator app." */
	description?: ReactNode;
	/** Under the title, with a recovery code @default "Enter one of the recovery codes you saved when you turned on two-factor authentication." */
	recoveryDescription?: ReactNode;
	/** Read before each digit's position, such as "Code 1 of 6" @default "Code" */
	codeLabel?: string;
	/** Accessible name of each digit of the code @default `${codeLabel} ${position} of ${length}` */
	digitLabel?: (position: number, length: number) => string;
	/** Under the digits when the code is sent incomplete @default "Enter every digit of the code" */
	incompleteCodeMessage?: ReactNode;
	/** @default "Recovery code" */
	recoveryCodeLabel?: string;
	/** @default "Enter a recovery code" */
	missingRecoveryCodeMessage?: ReactNode;
	/** @default "Verify" */
	submitLabel?: string;
	/** @default "Use a recovery code instead" */
	useRecoveryLabel?: string;
	/** @default "Use your authenticator app instead" */
	useAppLabel?: string;
	/** @default "Back to sign in" */
	signInLabel?: string;
	/** Shown when `onSubmit` throws something other than an Error @default "That code didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type MfaChallengeCardFactory = Factory<{
	props: MfaChallengeCardProps;
	ref: HTMLFormElement;
	stylesNames: MfaChallengeCardStylesNames;
}>;

const defaultProps = {
	codeLength: 6,
	title: "Two-factor authentication",
	description: "Enter the code from your authenticator app.",
	recoveryDescription: "Enter one of the recovery codes you saved when you turned on two-factor authentication.",
	codeLabel: "Code",
	recoveryCodeLabel: "Recovery code",
	incompleteCodeMessage: "Enter every digit of the code",
	missingRecoveryCodeMessage: "Enter a recovery code",
	submitLabel: "Verify",
	useRecoveryLabel: "Use a recovery code instead",
	useAppLabel: "Use your authenticator app instead",
	signInLabel: "Back to sign in",
	errorMessage: "That code didn't work. Try again.",
} satisfies Partial<MfaChallengeCardProps>;

export const MfaChallengeCard = factory<MfaChallengeCardFactory>((_props) => {
	"use memo";

	const props = useProps("MfaChallengeCard", defaultProps, _props);
	const {
		onSubmit,
		signInHref,
		codeLength,
		title,
		description,
		recoveryDescription,
		codeLabel,
		digitLabel,
		incompleteCodeMessage,
		recoveryCodeLabel,
		missingRecoveryCodeMessage,
		submitLabel,
		useRecoveryLabel,
		useAppLabel,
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

	const getStyles = useStyles<MfaChallengeCardFactory>({
		name: "MfaChallengeCard",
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

	const [method, setMethod] = useState<MfaMethod>("totp");
	const code = useOneTimeCode(codeLength);
	const [recoveryCode, setRecoveryCode] = useState("");
	const [switched, setSwitched] = useState(false);
	const [submitted, setSubmitted] = useState(false);

	const { linkComponent: Link } = useBlocksSettings();
	const submission = useAsyncAction(errorMessage);

	const complete = method === "totp" ? code.complete : recoveryCode.trim() !== "";
	const incomplete = submitted && !complete;

	const submit = (values: MfaChallengeCardValues) =>
		submission.run(async () => {
			try {
				await onSubmit(values);
			} catch (error) {
				if (values.method === "totp") {
					code.retry();
				}

				throw error;
			}
		});

	const switchMethod = (next: MfaMethod) => {
		submission.clearFailure();
		setSubmitted(false);
		setSwitched(true);
		setMethod(next);
	};

	return (
		<AuthCard
			getStyles={getStyles}
			title={title}
			description={method === "totp" ? description : recoveryDescription}
			failure={submission.failure}
			onSubmit={(form) => {
				setSubmitted(true);

				if (!complete) {
					return form.querySelector("input")?.focus();
				}

				submit(method === "totp" ? { method, code: code.value } : { method, code: recoveryCode.trim() });
			}}
			{...others}
		>
			{method === "totp" ? (
				<OneTimeCodeInput
					code={code}
					autoFocus={switched}
					onComplete={(value) => submit({ method: "totp", code: value })}
					ariaLabel={codeLabel}
					digitLabel={digitLabel}
					message={incomplete && incompleteCodeMessage}
					styles={{ root: { justifyContent: "center" } }}
					error={incomplete || Boolean(submission.failure)}
					readOnly={submission.pending}
				/>
			) : (
				<TextInput
					label={recoveryCodeLabel}
					autoComplete="one-time-code"
					autoCapitalize="off"
					spellCheck={false}
					autoFocus
					value={recoveryCode}
					onChange={(event) => setRecoveryCode(event.currentTarget.value)}
					error={incomplete && missingRecoveryCodeMessage}
					styles={{ input: { fontFamily: "var(--mantine-font-family-monospace)" } }}
				/>
			)}

			{children}

			<Button type="submit" fullWidth loading={submission.pending}>
				{submitLabel}
			</Button>

			<Stack gap="xs" align="center">
				<Anchor
					component="button"
					type="button"
					size="sm"
					disabled={submission.pending}
					onClick={() => switchMethod(method === "totp" ? "recovery" : "totp")}
				>
					{method === "totp" ? useRecoveryLabel : useAppLabel}
				</Anchor>
				{signInHref && (
					<Anchor size="sm" renderRoot={(root) => <Link {...root} href={signInHref} />}>
						{signInLabel}
					</Anchor>
				)}
			</Stack>
		</AuthCard>
	);
});

MfaChallengeCard.displayName = "mantine-saas-kit/MfaChallengeCard";
