import {
	Alert,
	Button,
	type Factory,
	factory,
	Stack,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import {
	type DialogStateProps,
	notifications,
	useAsyncAction,
	useDialogState,
	useNotificationsStore,
} from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useRef, useState } from "react";
import { CurrentPasswordInput } from "../../shared/CurrentPasswordInput";
import { DialogFrame } from "../../shared/DialogFrame";
import type { PasswordRule } from "../../shared/passwordRules";
import { NewPasswordInput } from "../NewPasswordInput/NewPasswordInput";

export interface ChangePasswordValues {
	password: string;
	/** Empty without `withCurrentPassword` */
	currentPassword: string;
}

export type ChangePasswordStylesNames = "body" | "description" | "actions" | "error";

export interface ChangePasswordProps extends DialogStateProps, StylesApiProps<ChangePasswordFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Saves the new password. It may be async: the dialog stays open and pending, and shows the error if it throws. */
	onSubmit: (values: ChangePasswordValues) => unknown;
	/** Asks for the current password first. Leave it out for an account without one, such as one that signs in with Google. @default true */
	withCurrentPassword?: boolean;
	/** Listed under the new password, which must meet them all, such as `passwordRules.minLength(12)` */
	passwordRules?: PasswordRule[];
	/** The account's email, which password managers save with the new password */
	email?: string;
	/** @default "Change your password" */
	title?: ReactNode;
	description?: ReactNode;
	/** @default "Current password" */
	currentPasswordLabel?: string;
	/** @default "Enter your current password" */
	missingPasswordMessage?: ReactNode;
	/** @default "New password" */
	passwordLabel?: string;
	/** Shown when the new password misses a rule @default "Choose a password that meets every rule" */
	weakPasswordMessage?: ReactNode;
	/** @default "Save the password" */
	submitLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** A toast once the password is saved */
	successMessage?: ReactNode;
	/** Shown when `onSubmit` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type ChangePasswordFactory = Factory<{
	props: ChangePasswordProps;
	stylesNames: ChangePasswordStylesNames;
}>;

const noRules: PasswordRule[] = [];

const defaultProps = {
	withCurrentPassword: true,
	passwordRules: noRules,
	title: "Change your password",
	currentPasswordLabel: "Current password",
	missingPasswordMessage: "Enter your current password",
	passwordLabel: "New password",
	weakPasswordMessage: "Choose a password that meets every rule",
	submitLabel: "Save the password",
	cancelLabel: "Cancel",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<ChangePasswordProps>;

export const ChangePassword = factory<ChangePasswordFactory>((_props) => {
	"use memo";

	const props = useProps("ChangePassword", defaultProps, _props);
	const {
		children,
		onSubmit,
		withCurrentPassword,
		passwordRules,
		email,
		title,
		description,
		currentPasswordLabel,
		missingPasswordMessage,
		passwordLabel,
		weakPasswordMessage,
		submitLabel,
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

	const getStyles = useStyles<ChangePasswordFactory>({
		name: "ChangePassword",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [currentPassword, setCurrentPassword] = useState("");
	const [password, setPassword] = useState("");
	const [submitted, setSubmitted] = useState(false);

	const formId = useId();
	const currentInput = useRef<HTMLInputElement>(null);
	const passwordInput = useRef<HTMLInputElement>(null);

	const toasts = useNotificationsStore();
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const missing = withCurrentPassword && currentPassword === "";
	const strong = password !== "" && passwordRules.every((rule) => rule.test(password));

	const reset = () => {
		setCurrentPassword("");
		setPassword("");
		setSubmitted(false);
		clearFailure();
	};

	const submit = () => {
		setSubmitted(true);

		if (missing) {
			return currentInput.current?.focus();
		}

		if (!strong) {
			return passwordInput.current?.focus();
		}

		run(async () => {
			await onSubmit({ password, currentPassword });
			setOpened(false);

			if (successMessage) {
				notifications.show({ color: "success", message: successMessage }, toasts);
			}
		});
	};

	return (
		<DialogFrame
			trigger={children}
			opened={opened}
			onChange={setOpened}
			onExitTransitionEnd={reset}
			pending={pending}
			title={title}
			closeLabel={closeLabel}
			cancelLabel={cancelLabel}
			actions={
				<Button variant="filled" type="submit" form={formId} loading={pending}>
					{submitLabel}
				</Button>
			}
			getStyles={getStyles}
		>
			<form
				id={formId}
				noValidate
				onSubmit={(event) => {
					event.preventDefault();
					submit();
				}}
			>
				<Stack gap="md" {...getStyles("body")}>
					{description && (
						<Text c="dimmed" {...getStyles("description")}>
							{description}
						</Text>
					)}

					{email !== undefined && <input hidden readOnly name="username" autoComplete="username" value={email} />}

					{withCurrentPassword && (
						<CurrentPasswordInput
							ref={currentInput}
							data-autofocus
							label={currentPasswordLabel}
							value={currentPassword}
							onChange={(event) => setCurrentPassword(event.currentTarget.value)}
							error={submitted && missing && missingPasswordMessage}
							readOnly={pending}
						/>
					)}

					<NewPasswordInput
						ref={passwordInput}
						data-autofocus={!withCurrentPassword || undefined}
						label={passwordLabel}
						rules={passwordRules}
						value={password}
						onChange={(event) => setPassword(event.currentTarget.value)}
						error={submitted && !missing && !strong && weakPasswordMessage}
						readOnly={pending}
					/>

					{failure && (
						<Alert color="danger" variant="light" role="alert" {...getStyles("error")}>
							{failure}
						</Alert>
					)}
				</Stack>
			</form>
		</DialogFrame>
	);
});

ChangePassword.displayName = "mantine-saas-kit/ChangePassword";
