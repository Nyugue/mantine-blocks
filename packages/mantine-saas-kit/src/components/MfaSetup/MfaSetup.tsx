import {
	Alert,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	PinInput,
	QRCode,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { CopyField, formatNumber, useAsyncAction, useFormatSettings } from "mantine-blocks";
import { type ReactNode, useState } from "react";

export type MfaSetupStylesNames = "root" | "step" | "stepTitle" | "stepDescription" | "qrCode" | "pin" | "error";

export interface MfaSetupProps extends BoxProps, StylesApiProps<MfaSetupFactory>, ElementProps<"form", "onSubmit"> {
	/** The `otpauth://` address the authenticator app scans */
	uri: string;
	/** The key in the address, for apps that can't scan */
	secret: string;
	/** Turns two-factor authentication on with the code the app shows. It may be async; if it throws, the code is cleared and the error shown. */
	onVerify: (code: string) => unknown;
	/** @default 6 */
	codeLength?: number;
	/** @default "Scan the QR code" */
	scanTitle?: ReactNode;
	/** @default "Open your authenticator app, such as 1Password or Google Authenticator, and scan this code." */
	scanDescription?: ReactNode;
	/** Names the QR code for screen readers, which would otherwise read the address and its key @default "QR code for your authenticator app" */
	qrCodeLabel?: string;
	/** Label of the key, for apps that can't scan @default "Can't scan it? Enter this key in the app instead" */
	secretLabel?: string;
	/** @default "Enter the code" */
	verifyTitle?: ReactNode;
	/** @default (length, formattedLength) => `Type the ${formattedLength}-digit code the app shows.` */
	verifyDescription?: (length: number, formattedLength: string) => ReactNode;
	/** Read before each digit's position, such as "Code 1 of 6" @default "Code" */
	codeLabel?: string;
	/** @default "Verify" */
	verifyLabel?: string;
	/** Shown once the code is accepted @default "Two-factor authentication is on." */
	verifiedMessage?: ReactNode;
	/** Shown when `onVerify` throws something other than an Error @default "That code didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type MfaSetupFactory = Factory<{
	props: MfaSetupProps;
	ref: HTMLFormElement;
	stylesNames: MfaSetupStylesNames;
}>;

const defaultProps = {
	codeLength: 6,
	scanTitle: "Scan the QR code",
	scanDescription: "Open your authenticator app, such as 1Password or Google Authenticator, and scan this code.",
	qrCodeLabel: "QR code for your authenticator app",
	secretLabel: "Can't scan it? Enter this key in the app instead",
	verifyTitle: "Enter the code",
	verifyDescription: (_length: number, formattedLength: string) =>
		`Type the ${formattedLength}-digit code the app shows.`,
	codeLabel: "Code",
	verifyLabel: "Verify",
	verifiedMessage: "Two-factor authentication is on.",
	errorMessage: "That code didn't work. Try again.",
} satisfies Partial<MfaSetupProps>;

export const MfaSetup = factory<MfaSetupFactory>((_props) => {
	"use memo";

	const props = useProps("MfaSetup", defaultProps, _props);
	const {
		uri,
		secret,
		onVerify,
		codeLength,
		scanTitle,
		scanDescription,
		qrCodeLabel,
		secretLabel,
		verifyTitle,
		verifyDescription,
		codeLabel,
		verifyLabel,
		verifiedMessage,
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

	const getStyles = useStyles<MfaSetupFactory>({
		name: "MfaSetup",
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

	const verification = useAsyncAction(errorMessage);
	const [{ locale }] = useFormatSettings();
	const [code, setCode] = useState("");
	const [attempt, setAttempt] = useState(0);
	const [verified, setVerified] = useState(false);

	const verify = (value: string) =>
		verification.run(async () => {
			try {
				await onVerify(value);
			} catch (error) {
				setCode("");
				setAttempt((current) => current + 1);
				throw error;
			}

			setVerified(true);
		});

	return (
		<Box
			component="form"
			noValidate
			onSubmit={(event) => {
				event.preventDefault();
				if (code.replace(/\s/g, "").length === codeLength) verify(code);
			}}
			{...getStyles("root")}
			{...others}
		>
			<Stack gap="xl">
				<Group align="flex-start" gap="lg" wrap="wrap" {...getStyles("step")}>
					<Box bg="white" p="xs" bdrs="md" {...getStyles("qrCode")}>
						<QRCode value={uri} margin={2} aria-label={qrCodeLabel} />
					</Box>
					<Stack gap="sm" flex="1 1 16rem">
						<div>
							<Text fw={500} {...getStyles("stepTitle")}>
								{scanTitle}
							</Text>
							<Text size="sm" c="dimmed" {...getStyles("stepDescription")}>
								{scanDescription}
							</Text>
						</div>
						<CopyField label={secretLabel} value={secret} />
					</Stack>
				</Group>

				<Stack gap="sm" {...getStyles("step")}>
					<div>
						<Text fw={500} {...getStyles("stepTitle")}>
							{verifyTitle}
						</Text>
						<Text size="sm" c="dimmed" {...getStyles("stepDescription")}>
							{verifyDescription(codeLength, formatNumber(codeLength, { locale }))}
						</Text>
					</div>

					{verification.failure && (
						<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
							{verification.failure}
						</Alert>
					)}

					{verified ? (
						<Alert color="success" variant="light" role="status">
							{verifiedMessage}
						</Alert>
					) : (
						<Group gap="md" wrap="wrap">
							<PinInput
								key={attempt}
								autoFocus={attempt > 0}
								length={codeLength}
								value={code}
								onChange={setCode}
								onComplete={verify}
								type="number"
								oneTimeCode
								ariaLabel={codeLabel}
								placeholder=""
								error={Boolean(verification.failure)}
								disabled={verification.pending}
								{...getStyles("pin")}
							/>
							<Button type="submit" loading={verification.pending}>
								{verifyLabel}
							</Button>
						</Group>
					)}
				</Stack>
			</Stack>
		</Box>
	);
});

MfaSetup.displayName = "mantine-saas-kit/MfaSetup";
