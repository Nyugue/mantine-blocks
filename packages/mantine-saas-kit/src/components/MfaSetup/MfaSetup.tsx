import {
	Alert,
	Box,
	Button,
	type Factory,
	factory,
	Group,
	QRCode,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import {
	CopyField,
	type DialogStateProps,
	formatNumber,
	notifications,
	useAsyncAction,
	useDialogState,
	useFormatSettings,
	useNotificationsStore,
} from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useRef, useState } from "react";
import { DialogFrame } from "../../shared/DialogFrame";
import { focusFirstDigit, OneTimeCodeInput, useOneTimeCode } from "../../shared/oneTimeCode";

export type MfaSetupStylesNames =
	| "body"
	| "step"
	| "stepTitle"
	| "stepDescription"
	| "qrCode"
	| "pin"
	| "error"
	| "actions";

export interface MfaSetupProps extends DialogStateProps, StylesApiProps<MfaSetupFactory> {
	/** The trigger, usually a button, which opens the dialog on click. Without one, and without `opened`, a button labelled with the title opens it. */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** The `otpauth://` address the authenticator app scans */
	uri: string;
	/** The key in the address, for apps that can't scan */
	secret: string;
	/** Turns two-factor authentication on with the code the app shows. It may be async: the dialog stays open and pending, and if it throws, the code is cleared and the error shown. */
	onVerify: (code: string) => unknown;
	/** @default 6 */
	codeLength?: number;
	/** @default "Set up two-factor authentication" */
	title?: ReactNode;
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
	/** Accessible name of each digit of the code @default `${codeLabel} ${position} of ${length}` */
	digitLabel?: (position: number, length: number) => string;
	/** Under the digits when the code is sent incomplete @default "Enter every digit of the code" */
	incompleteCodeMessage?: ReactNode;
	/** @default "Verify" */
	verifyLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** A toast once the code is accepted, none when empty @default "Two-factor authentication is on." */
	successMessage?: ReactNode;
	/** Shown when `onVerify` throws something other than an Error @default "That code didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type MfaSetupFactory = Factory<{
	props: MfaSetupProps;
	stylesNames: MfaSetupStylesNames;
}>;

const defaultProps = {
	codeLength: 6,
	title: "Set up two-factor authentication",
	scanTitle: "Scan the QR code",
	scanDescription: "Open your authenticator app, such as 1Password or Google Authenticator, and scan this code.",
	qrCodeLabel: "QR code for your authenticator app",
	secretLabel: "Can't scan it? Enter this key in the app instead",
	verifyTitle: "Enter the code",
	verifyDescription: (_length: number, formattedLength: string) =>
		`Type the ${formattedLength}-digit code the app shows.`,
	codeLabel: "Code",
	incompleteCodeMessage: "Enter every digit of the code",
	verifyLabel: "Verify",
	cancelLabel: "Cancel",
	closeLabel: "Close",
	successMessage: "Two-factor authentication is on.",
	errorMessage: "That code didn't work. Try again.",
} satisfies Partial<MfaSetupProps>;

export const MfaSetup = factory<MfaSetupFactory>((_props) => {
	"use memo";

	const props = useProps("MfaSetup", defaultProps, _props);
	const {
		children,
		uri,
		secret,
		onVerify,
		codeLength,
		title,
		scanTitle,
		scanDescription,
		qrCodeLabel,
		secretLabel,
		verifyTitle,
		verifyDescription,
		codeLabel,
		digitLabel,
		incompleteCodeMessage,
		verifyLabel,
		cancelLabel,
		closeLabel,
		successMessage,
		errorMessage,
		opened: openedProp,
		onOpen,
		onClose,
		classNames,
		styles,
		unstyled,
		vars,
		attributes,
	} = props;

	const getStyles = useStyles<MfaSetupFactory>({
		name: "MfaSetup",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const code = useOneTimeCode(codeLength);
	const [submitted, setSubmitted] = useState(false);

	const formId = useId();
	const firstDigit = useRef<HTMLInputElement>(null);

	const toasts = useNotificationsStore();
	const [{ locale }] = useFormatSettings();
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);
	const incomplete = submitted && !code.complete;

	const reset = () => {
		code.reset();
		setSubmitted(false);
		clearFailure();
	};

	const verify = (value: string) =>
		run(async () => {
			try {
				await onVerify(value);
			} catch (error) {
				code.retry();
				throw error;
			}

			setOpened(false);

			if (successMessage) {
				notifications.show({ color: "success", message: successMessage }, toasts);
			}
		});

	return (
		<DialogFrame
			trigger={children}
			withDefaultTrigger={openedProp === undefined}
			opened={opened}
			onChange={setOpened}
			onExitTransitionEnd={reset}
			size="lg"
			pending={pending}
			title={title}
			closeLabel={closeLabel}
			cancelLabel={cancelLabel}
			actions={
				<Button type="submit" form={formId} loading={pending}>
					{verifyLabel}
				</Button>
			}
			getStyles={getStyles}
		>
			<form
				id={formId}
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					setSubmitted(true);

					if (code.complete) {
						verify(code.value);
					} else {
						firstDigit.current?.focus();
					}
				}}
			>
				<Stack gap="xl" {...getStyles("body")}>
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

						{failure && (
							<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
								{failure}
							</Alert>
						)}

						<OneTimeCodeInput
							ref={firstDigit}
							code={code}
							getInputProps={focusFirstDigit}
							onComplete={verify}
							ariaLabel={codeLabel}
							digitLabel={digitLabel}
							message={incomplete && incompleteCodeMessage}
							error={incomplete || Boolean(failure)}
							readOnly={pending}
							{...getStyles("pin")}
						/>
					</Stack>
				</Stack>
			</form>
		</DialogFrame>
	);
});

MfaSetup.displayName = "mantine-saas-kit/MfaSetup";
