import { type Factory, factory, Input, type StylesApiProps, TextInput, useProps, useStyles } from "@mantine/core";
import { type DialogStateProps, PermissionGate, useAsyncAction, useDialogState, withTrigger } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import type { ApiScope, ApiScopesValue } from "../../shared/apiKeys";
import { SecretDialog } from "../../shared/SecretDialog";
import { ApiScopesPicker, type ApiScopesPickerProps } from "../ApiScopesPicker/ApiScopesPicker";

export type CreateApiKeyStylesNames = "body" | "error" | "warning" | "actions";

export interface CreateApiKeyProps extends DialogStateProps, StylesApiProps<CreateApiKeyFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** Accessible name of the close button @default "Close" */
	closeLabel?: string;
	/** What a key can be given access to */
	scopes: ApiScope[];
	/** Names already taken, which a new key can't reuse */
	existingNames?: string[];
	/** Creates the key and returns its secret, which the dialog shows once. It may be async: the dialog stays pending and shows the error if it throws. */
	onCreate: (draft: { name: string; scopes: ApiScopesValue }) => { secret: string } | Promise<{ secret: string }>;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** @default "Create an API key" */
	title?: ReactNode;
	/** @default "Name" */
	nameLabel?: string;
	/** @default "So you can tell keys apart" */
	nameDescription?: ReactNode;
	/** @default (name) => `There's already a key called ${name}.` */
	nameTakenMessage?: (name: string) => ReactNode;
	/** @default "Access" */
	scopesLabel?: string;
	/** Props of the `ApiScopesPicker`, such as its labels */
	scopesPickerProps?: Omit<
		Partial<ApiScopesPickerProps>,
		"scopes" | "value" | "defaultValue" | "onChange" | "readOnly"
	>;
	/** @default "Create key" */
	createLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Title once the key exists @default "Copy your new key" */
	createdTitle?: ReactNode;
	/** @default "Secret key" */
	secretLabel?: string;
	/** @default "Copy it now. You won't see it again." */
	secretWarning?: ReactNode;
	/** @default "Done" */
	doneLabel?: string;
	/** Shown when `onCreate` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type CreateApiKeyFactory = Factory<{
	props: CreateApiKeyProps;
	stylesNames: CreateApiKeyStylesNames;
}>;

const defaultProps = {
	title: "Create an API key",
	nameLabel: "Name",
	nameDescription: "So you can tell keys apart",
	nameTakenMessage: (name: string) => `There's already a key called ${name}.`,
	scopesLabel: "Access",
	createLabel: "Create key",
	cancelLabel: "Cancel",
	createdTitle: "Copy your new key",
	secretLabel: "Secret key",
	secretWarning: "Copy it now. You won't see it again.",
	doneLabel: "Done",
	closeLabel: "Close",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<CreateApiKeyProps>;

const noNames: string[] = [];

export const CreateApiKey = factory<CreateApiKeyFactory>((_props) => {
	"use memo";

	const props = useProps("CreateApiKey", defaultProps, _props);
	const {
		children,
		scopes,
		existingNames = noNames,
		onCreate,
		disabledReason,
		title,
		nameLabel,
		nameDescription,
		nameTakenMessage,
		scopesLabel,
		scopesPickerProps,
		createLabel,
		cancelLabel,
		createdTitle,
		secretLabel,
		secretWarning,
		doneLabel,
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

	const getStyles = useStyles<CreateApiKeyFactory>({
		name: "CreateApiKey",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [name, setName] = useState("");
	const [access, setAccess] = useState<ApiScopesValue>({});
	const [secret, setSecret] = useState<string | null>(null);
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const trimmed = name.trim();
	const taken = existingNames.some((existing) => existing.trim().toLowerCase() === trimmed.toLowerCase());
	const granted = Object.values(access).some((level) => level !== "none");

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	const reset = () => {
		setName("");
		setAccess({});
		setSecret(null);
		clearFailure();
	};

	const create = () =>
		run(async () => {
			const created = await onCreate({ name: trimmed, scopes: access });

			setSecret(created.secret);
		});

	return (
		<>
			{withTrigger(children, () => setOpened(true))}
			<SecretDialog
				opened={opened}
				onClose={() => setOpened(false)}
				onExitTransitionEnd={reset}
				secret={secret}
				title={title}
				createdTitle={createdTitle}
				closeLabel={closeLabel}
				secretLabel={secretLabel}
				secretWarning={secretWarning}
				cancelLabel={cancelLabel}
				createLabel={createLabel}
				doneLabel={doneLabel}
				pending={pending}
				failure={failure}
				canCreate={trimmed !== "" && !taken && granted}
				onCreate={create}
				getStyles={getStyles}
			>
				<TextInput
					data-autofocus
					label={nameLabel}
					description={nameDescription}
					value={name}
					onChange={(event) => setName(event.currentTarget.value)}
					error={taken && nameTakenMessage(trimmed)}
					readOnly={pending}
				/>

				<Input.Wrapper label={scopesLabel} labelElement="div">
					<ApiScopesPicker
						{...scopesPickerProps}
						scopes={scopes}
						value={access}
						onChange={setAccess}
						readOnly={pending}
					/>
				</Input.Wrapper>
			</SecretDialog>
		</>
	);
});

CreateApiKey.displayName = "mantine-saas-kit/CreateApiKey";
