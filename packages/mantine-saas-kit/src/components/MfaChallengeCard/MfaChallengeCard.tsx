import {
	Anchor,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	PinInput,
	Stack,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { useAsyncAction, useBlocksSettings } from "mantine-blocks";
import { type ReactNode, useState } from "react";
import { AuthCard } from "../../shared/AuthCard";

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
	/** @default "Recovery code" */
	recoveryCodeLabel?: string;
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
		recoveryCodeLabel,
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

	const { linkComponent: Link } = useBlocksSettings();
	const submission = useAsyncAction(errorMessage);

	const [method, setMethod] = useState<MfaMethod>("totp");
	const [code, setCode] = useState("");
	const [recoveryCode, setRecoveryCode] = useState("");
	const [attempt, setAttempt] = useState(0);
	const [switched, setSwitched] = useState(false);
	const [incomplete, setIncomplete] = useState(false);

	const complete = method === "totp" ? code.replace(/\s/g, "").length === codeLength : recoveryCode.trim() !== "";

	const submit = (values: MfaChallengeCardValues) =>
		submission.run(async () => {
			try {
				await onSubmit(values);
			} catch (error) {
				if (values.method === "totp") {
					setCode("");
					setAttempt((current) => current + 1);
				}
				throw error;
			}
		});

	const switchMethod = (next: MfaMethod) => {
		submission.clearFailure();
		setIncomplete(false);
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
				setIncomplete(!complete);
				if (!complete) return form.querySelector("input")?.focus();
				submit(method === "totp" ? { method, code } : { method, code: recoveryCode.trim() });
			}}
			{...others}
		>
			{method === "totp" ? (
				<PinInput
					key={attempt}
					autoFocus={switched || attempt > 0}
					length={codeLength}
					value={code}
					onChange={setCode}
					onComplete={(value) => submit({ method: "totp", code: value })}
					type="number"
					oneTimeCode
					ariaLabel={codeLabel}
					placeholder=""
					styles={{ root: { justifyContent: "center" } }}
					error={incomplete || Boolean(submission.failure)}
					disabled={submission.pending}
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
					error={incomplete}
					styles={{ input: { fontFamily: "var(--mantine-font-family-monospace)" } }}
				/>
			)}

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
