import {
	Alert,
	Box,
	Button,
	type Factory,
	factory,
	Group,
	Modal,
	PinInput,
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
	withTrigger,
} from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useState } from "react";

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
	/** The trigger, usually a button, which opens the dialog on click */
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
	verifyLabel: "Verify",
	cancelLabel: "Cancel",
	closeLabel: "Close",
	successMessage: "Two-factor authentication is on.",
	errorMessage: "That code didn't work. Try again.",
} satisfies Partial<MfaSetupProps>;

const focusFirstDigit = (index: number) => (index === 0 ? { "data-autofocus": true } : {});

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

	const toasts = useNotificationsStore();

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

	const formId = useId();
	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);
	const [{ locale }] = useFormatSettings();
	const [code, setCode] = useState("");
	const [attempt, setAttempt] = useState(0);

	const reset = () => {
		setCode("");
		setAttempt(0);
		clearFailure();
	};

	const close = () => {
		if (!pending) setOpened(false);
	};

	const verify = (value: string) =>
		run(async () => {
			try {
				await onVerify(value);
			} catch (error) {
				setCode("");
				setAttempt((current) => current + 1);
				throw error;
			}

			setOpened(false);
			if (successMessage) notifications.show({ color: "success", message: successMessage }, toasts);
		});

	return (
		<>
			{withTrigger(children, () => setOpened(true))}
			<Modal.Root opened={opened} onClose={close} onExitTransitionEnd={reset} size="lg">
				<Modal.Overlay />
				<Modal.Content>
					<Modal.Header>
						<Modal.Title>{title}</Modal.Title>
						<Modal.CloseButton aria-label={closeLabel} />
					</Modal.Header>
					<Modal.Body>
						<form
							id={formId}
							noValidate
							onSubmit={(event) => {
								event.preventDefault();
								if (code.replace(/\s/g, "").length === codeLength) verify(code);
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

									<PinInput
										key={attempt}
										autoFocus={attempt > 0}
										getInputProps={focusFirstDigit}
										length={codeLength}
										value={code}
										onChange={setCode}
										onComplete={verify}
										type="number"
										oneTimeCode
										ariaLabel={codeLabel}
										placeholder=""
										error={Boolean(failure)}
										disabled={pending}
										{...getStyles("pin")}
									/>
								</Stack>
							</Stack>
						</form>
					</Modal.Body>
					<Modal.Footer>
						<Group justify="flex-end" gap="sm" flex={1} {...getStyles("actions")}>
							<Button variant="default" disabled={pending} onClick={close}>
								{cancelLabel}
							</Button>
							<Button type="submit" form={formId} loading={pending}>
								{verifyLabel}
							</Button>
						</Group>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</>
	);
});

MfaSetup.displayName = "mantine-saas-kit/MfaSetup";
