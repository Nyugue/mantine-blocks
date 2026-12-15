import {
	Alert,
	Anchor,
	Button,
	Divider,
	type Factory,
	factory,
	Group,
	Modal,
	PasswordInput,
	PinInput,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { type DialogStateProps, UserChip, useAsyncAction, useDialogState, withTrigger } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useRef, useState } from "react";
import { ProviderButtons, type SignInProvider } from "../../shared/signInProviders";

export type ReauthMethod = "password" | "code";

export interface ReauthValues {
	method: ReauthMethod;
	/** With the password method */
	password?: string;
	/** With the code method */
	code?: string;
}

export type ReauthModalStylesNames = "body" | "description" | "account" | "actions";

export interface ReauthModalProps extends DialogStateProps, StylesApiProps<ReauthModalFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** The signed-in account, shown so it's clear who confirms */
	email?: string;
	/** The ways to confirm, the first one shown first. With both, a link switches between them. @default ["password"] */
	methods?: ReauthMethod[];
	/** Checks the password or the code. It may be async: the dialog stays open and pending, and shows the error if it throws. Without it, the dialog shows only its `providers`. */
	onSubmit?: (values: ReauthValues) => unknown;
	/** Services to confirm with, such as Google or a company's single sign-on, each a button above the field */
	providers?: SignInProvider[];
	/** Confirms with the picked provider's `value`. It may be async like `onSubmit`. */
	onProvider?: (provider: string) => unknown;
	/** Runs once `onSubmit` or `onProvider` succeeds and the dialog closes, such as to show what needed confirming */
	onConfirmed?: () => void;
	/** @default 6 */
	codeLength?: number;
	/** @default "Confirm it's you" */
	title?: ReactNode;
	/** With the password @default "Enter your password to continue." */
	description?: ReactNode;
	/** With the code @default "Enter the code from your authenticator app." */
	codeDescription?: ReactNode;
	/** Without `onSubmit` @default "Sign in again to continue." */
	providersDescription?: ReactNode;
	/** @default "Password" */
	passwordLabel?: string;
	/** Read before each digit's position, such as "Code 1 of 6" @default "Code" */
	codeLabel?: string;
	/** Switches to the password method @default "Use your password instead" */
	usePasswordLabel?: string;
	/** Switches to the code method @default "Use your authenticator app instead" */
	useCodeLabel?: string;
	/** A provider's button @default (label) => `Continue with ${label}` */
	providerLabel?: (label: string) => string;
	/** Between the providers and the field @default "or" */
	orLabel?: string;
	/** @default "Confirm" */
	submitLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** Shown when a callback throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ReauthModalFactory = Factory<{
	props: ReauthModalProps;
	stylesNames: ReauthModalStylesNames;
}>;

const defaultProps = {
	methods: ["password"],
	codeLength: 6,
	title: "Confirm it's you",
	description: "Enter your password to continue.",
	codeDescription: "Enter the code from your authenticator app.",
	providersDescription: "Sign in again to continue.",
	passwordLabel: "Password",
	codeLabel: "Code",
	usePasswordLabel: "Use your password instead",
	useCodeLabel: "Use your authenticator app instead",
	providerLabel: (label: string) => `Continue with ${label}`,
	orLabel: "or",
	submitLabel: "Confirm",
	cancelLabel: "Cancel",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ReauthModalProps>;

const focusFirstDigit = (index: number) => (index === 0 ? { "data-autofocus": true } : {});

export const ReauthModal = factory<ReauthModalFactory>((_props) => {
	"use memo";

	const props = useProps("ReauthModal", defaultProps, _props);
	const {
		children,
		email,
		methods,
		onSubmit,
		providers,
		onProvider,
		onConfirmed,
		codeLength,
		title,
		description,
		codeDescription,
		providersDescription,
		passwordLabel,
		codeLabel,
		usePasswordLabel,
		useCodeLabel,
		providerLabel,
		orLabel,
		submitLabel,
		cancelLabel,
		closeLabel,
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

	const getStyles = useStyles<ReauthModalFactory>({
		name: "ReauthModal",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const formId = useId();
	const field = useRef<HTMLInputElement>(null);
	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const { pending, failure, key, run, clearFailure } = useAsyncAction<string>(errorMessage);
	const [chosen, setChosen] = useState<ReauthMethod | null>(null);
	const [password, setPassword] = useState("");
	const [code, setCode] = useState("");
	const [attempt, setAttempt] = useState(0);
	const [incomplete, setIncomplete] = useState(false);

	const method = chosen !== null && methods.includes(chosen) ? chosen : (methods[0] ?? "password");
	const other = methods.find((candidate) => candidate !== method);
	const provider = pending ? key : undefined;
	const submitting = pending && provider === undefined;

	const reset = () => {
		setChosen(null);
		setPassword("");
		setCode("");
		setIncomplete(false);
		clearFailure();
	};

	const close = () => {
		if (!pending) setOpened(false);
	};

	const confirm = (action: () => unknown, runKey?: string) =>
		run(async () => {
			await action();
			setOpened(false);
			onConfirmed?.();
		}, runKey);

	const submit = (values: ReauthValues) => {
		if (!onSubmit) return;

		confirm(async () => {
			try {
				await onSubmit(values);
			} catch (error) {
				if (values.method === "code") {
					setCode("");
					setAttempt((current) => current + 1);
				}
				throw error;
			}
		});
	};

	const switchMethod = (next: ReauthMethod) => {
		clearFailure();
		setIncomplete(false);
		setChosen(next);
	};

	return (
		<>
			{withTrigger(children, () => setOpened(true))}
			<Modal.Root opened={opened} onClose={close} onExitTransitionEnd={reset}>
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
								const complete =
									method === "password" ? password !== "" : code.replace(/\s/g, "").length === codeLength;

								setIncomplete(!complete);
								if (!complete) return field.current?.focus();
								submit(method === "password" ? { method, password } : { method, code });
							}}
						>
							<Stack gap="md" {...getStyles("body")}>
								<Text size="sm" c="dimmed" {...getStyles("description")}>
									{!onSubmit ? providersDescription : method === "code" ? codeDescription : description}
								</Text>

								{email && <UserChip user={{ name: email }} {...getStyles("account")} />}

								{providers && onProvider && (
									<ProviderButtons
										providers={providers}
										label={providerLabel}
										pending={provider}
										disabled={submitting}
										onPick={(picked) => confirm(() => onProvider(picked), picked)}
									/>
								)}

								{providers && onProvider && onSubmit && <Divider label={orLabel} labelPosition="center" />}

								{onSubmit && method === "password" && (
									<>
										{email && <input hidden readOnly name="username" autoComplete="username" value={email} />}
										<PasswordInput
											ref={field}
											data-autofocus
											autoFocus={chosen !== null}
											label={passwordLabel}
											autoComplete="current-password"
											value={password}
											onChange={(event) => setPassword(event.currentTarget.value)}
											error={incomplete}
											readOnly={pending}
										/>
									</>
								)}

								{onSubmit && method === "code" && (
									<PinInput
										key={attempt}
										ref={field}
										autoFocus={chosen !== null || attempt > 0}
										getInputProps={focusFirstDigit}
										length={codeLength}
										value={code}
										onChange={setCode}
										onComplete={(value) => submit({ method: "code", code: value })}
										type="number"
										oneTimeCode
										ariaLabel={codeLabel}
										placeholder=""
										error={incomplete || Boolean(failure)}
										disabled={pending}
									/>
								)}

								{onSubmit && other && (
									<Anchor
										component="button"
										type="button"
										size="sm"
										w="fit-content"
										disabled={pending}
										onClick={() => switchMethod(other)}
									>
										{other === "code" ? useCodeLabel : usePasswordLabel}
									</Anchor>
								)}

								{failure && (
									<Alert color="danger" variant="light" role="alert">
										{failure}
									</Alert>
								)}
							</Stack>
						</form>
					</Modal.Body>
					<Modal.Footer>
						<Group justify="flex-end" gap="sm" flex={1} {...getStyles("actions")}>
							<Button variant="default" disabled={pending} onClick={close}>
								{cancelLabel}
							</Button>
							{onSubmit && (
								<Button type="submit" form={formId} loading={submitting} disabled={provider !== undefined}>
									{submitLabel}
								</Button>
							)}
						</Group>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</>
	);
});

ReauthModal.displayName = "mantine-saas-kit/ReauthModal";
