import { Alert, Button, type Factory, factory, Group, Input, Modal, Stack, TextInput, useProps } from "@mantine/core";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import type { ApiScope, ApiScopesValue } from "../../shared/apiKeys";
import { useAsyncAction, withTrigger } from "../../shared/asyncAction";
import { type DialogStateProps, useDialogState } from "../../shared/dialogState";
import { ApiScopesPicker } from "../ApiScopesPicker/ApiScopesPicker";
import { CopyField } from "../CopyField/CopyField";
import { PermissionGate } from "../PermissionGate/PermissionGate";

export interface CreateApiKeyProps extends DialogStateProps {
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
	/** @default "A key already has this name" */
	nameTakenMessage?: ReactNode;
	/** @default "Access" */
	scopesLabel?: string;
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
}>;

const defaultProps = {
	title: "Create an API key",
	nameLabel: "Name",
	nameDescription: "So you can tell keys apart",
	nameTakenMessage: "A key already has this name",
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
	} = useProps("CreateApiKey", defaultProps, _props);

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

	const open = () => {
		setName("");
		setAccess({});
		setSecret(null);
		clearFailure();
		setOpened(true);
	};

	const close = () => {
		if (!pending) setOpened(false);
	};

	const create = () =>
		run(async () => {
			const created = await onCreate({ name: trimmed, scopes: access });

			setSecret(created.secret);
		});

	return (
		<>
			{withTrigger(children, open)}
			<Modal
				opened={opened}
				closeButtonProps={{ "aria-label": closeLabel }}
				onClose={close}
				title={secret === null ? title : createdTitle}
				size="lg"
				closeOnClickOutside={false}
			>
				{secret === null ? (
					<Stack gap="md">
						<TextInput
							data-autofocus
							label={nameLabel}
							description={nameDescription}
							value={name}
							onChange={(event) => setName(event.currentTarget.value)}
							error={taken && nameTakenMessage}
							readOnly={pending}
						/>

						<Input.Wrapper label={scopesLabel}>
							<ApiScopesPicker scopes={scopes} value={access} onChange={setAccess} readOnly={pending} />
						</Input.Wrapper>

						{failure && (
							<Alert color="danger" variant="light">
								{failure}
							</Alert>
						)}

						<Group justify="flex-end" gap="sm">
							<Button variant="default" disabled={pending} onClick={close}>
								{cancelLabel}
							</Button>
							<Button loading={pending} disabled={trimmed === "" || taken || !granted} onClick={create}>
								{createLabel}
							</Button>
						</Group>
					</Stack>
				) : (
					<Stack gap="md">
						<CopyField label={secretLabel} value={secret} />
						<Alert color="warning" variant="light">
							{secretWarning}
						</Alert>
						<Group justify="flex-end">
							<Button onClick={close}>{doneLabel}</Button>
						</Group>
					</Stack>
				)}
			</Modal>
		</>
	);
});

CreateApiKey.displayName = "mantine-blocks/CreateApiKey";
