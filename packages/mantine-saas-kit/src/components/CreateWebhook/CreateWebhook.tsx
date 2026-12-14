import {
	Alert,
	Button,
	Checkbox,
	Code,
	type Factory,
	factory,
	Group,
	Modal,
	Stack,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import {
	CopyField,
	type DialogStateProps,
	PermissionGate,
	useAsyncAction,
	useDialogState,
	withTrigger,
} from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";

export interface WebhookEventType {
	/** Shown as it is, such as "invoice.paid" */
	value: string;
	/** Under the event type, such as when it fires */
	description?: string;
}

export type CreateWebhookStylesNames = "body" | "events" | "error" | "warning" | "actions";

export interface CreateWebhookProps extends DialogStateProps, StylesApiProps<CreateWebhookFactory> {
	/** The trigger, usually a button, which opens the dialog on click */
	children?: ReactElement<{ onClick?: (event: MouseEvent) => void }>;
	/** What an endpoint can subscribe to */
	eventTypes: WebhookEventType[];
	/** Creates the endpoint. When it returns a signing `secret`, the dialog shows it once. It may be async: the dialog stays pending and shows the error if it throws. */
	onCreate: (draft: { url: string; events: string[] }) => unknown;
	/** Disables the trigger and shows why */
	disabledReason?: ReactNode;
	/** @default "Add an endpoint" */
	title?: ReactNode;
	/** @default "Endpoint URL" */
	urlLabel?: string;
	/** @default "https://example.com/webhooks" */
	urlPlaceholder?: string;
	/** @default "Enter an https:// address" */
	urlInvalidMessage?: ReactNode;
	/** @default "Events to send" */
	eventsLabel?: string;
	/** @default "Add endpoint" */
	createLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** Title once the endpoint exists with a secret @default "Copy the signing secret" */
	createdTitle?: ReactNode;
	/** @default "Signing secret" */
	secretLabel?: string;
	/** @default "Copy it now. You won't see it again." */
	secretWarning?: ReactNode;
	/** Names the dialog's close button @default "Close" */
	closeLabel?: string;
	/** @default "Done" */
	doneLabel?: string;
	/** Shown when `onCreate` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type CreateWebhookFactory = Factory<{
	props: CreateWebhookProps;
	stylesNames: CreateWebhookStylesNames;
}>;

const defaultProps = {
	title: "Add an endpoint",
	urlLabel: "Endpoint URL",
	urlPlaceholder: "https://example.com/webhooks",
	urlInvalidMessage: "Enter an https:// address",
	eventsLabel: "Events to send",
	createLabel: "Add endpoint",
	cancelLabel: "Cancel",
	createdTitle: "Copy the signing secret",
	secretLabel: "Signing secret",
	secretWarning: "Copy it now. You won't see it again.",
	closeLabel: "Close",
	doneLabel: "Done",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<CreateWebhookProps>;

const secure = (url: string) => URL.canParse(url) && new URL(url).protocol === "https:";

const secretOf = (created: unknown) =>
	typeof created === "object" && created !== null && "secret" in created && typeof created.secret === "string"
		? created.secret
		: null;

export const CreateWebhook = factory<CreateWebhookFactory>((_props) => {
	"use memo";

	const props = useProps("CreateWebhook", defaultProps, _props);
	const {
		children,
		eventTypes,
		onCreate,
		disabledReason,
		title,
		urlLabel,
		urlPlaceholder,
		urlInvalidMessage,
		eventsLabel,
		createLabel,
		cancelLabel,
		createdTitle,
		secretLabel,
		secretWarning,
		closeLabel,
		doneLabel,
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

	const getStyles = useStyles<CreateWebhookFactory>({
		name: "CreateWebhook",
		classes: {},
		props,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const [opened, setOpened] = useDialogState({ opened: openedProp, onOpen, onClose });
	const [url, setUrl] = useState("");
	const [events, setEvents] = useState<string[]>([]);
	const [secret, setSecret] = useState<string | null>(null);
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const trimmed = url.trim();
	const invalid = trimmed !== "" && !secure(trimmed);

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	const open = () => {
		setUrl("");
		setEvents([]);
		setSecret(null);
		clearFailure();
		setOpened(true);
	};

	const close = () => {
		if (!pending) setOpened(false);
	};

	const create = () =>
		run(async () => {
			const created = secretOf(await onCreate({ url: trimmed, events }));

			if (created === null) setOpened(false);
			else setSecret(created);
		});

	return (
		<>
			{withTrigger(children, open)}
			<Modal.Root opened={opened} onClose={close} size="lg" closeOnClickOutside={false}>
				<Modal.Overlay />
				<Modal.Content>
					<Modal.Header>
						<Modal.Title>{secret === null ? title : createdTitle}</Modal.Title>
						<Modal.CloseButton aria-label={closeLabel} />
					</Modal.Header>
					<Modal.Body>
						{secret === null ? (
							<Stack gap="md" {...getStyles("body")}>
								<TextInput
									data-autofocus
									type="url"
									label={urlLabel}
									placeholder={urlPlaceholder}
									value={url}
									onChange={(event) => setUrl(event.currentTarget.value)}
									error={invalid && urlInvalidMessage}
									readOnly={pending}
								/>

								<Checkbox.Group label={eventsLabel} value={events} onChange={setEvents}>
									<Stack gap="xs" mt="xs" {...getStyles("events")}>
										{eventTypes.map(({ value, description }) => (
											<Checkbox
												key={value}
												value={value}
												label={<Code>{value}</Code>}
												description={description}
												disabled={pending}
											/>
										))}
									</Stack>
								</Checkbox.Group>

								{failure && (
									<Alert color="danger" variant="light" {...getStyles("error")}>
										{failure}
									</Alert>
								)}
							</Stack>
						) : (
							<Stack gap="md" {...getStyles("body")}>
								<Alert color="warning" {...getStyles("warning")}>
									{secretWarning}
								</Alert>
								<CopyField label={secretLabel} value={secret} />
							</Stack>
						)}
					</Modal.Body>
					<Modal.Footer>
						<Group justify="flex-end" gap="sm" flex={1} {...getStyles("actions")}>
							{secret === null ? (
								<>
									<Button variant="default" onClick={close} disabled={pending}>
										{cancelLabel}
									</Button>
									<Button onClick={create} loading={pending} disabled={!secure(trimmed) || events.length === 0}>
										{createLabel}
									</Button>
								</>
							) : (
								<Button onClick={close}>{doneLabel}</Button>
							)}
						</Group>
					</Modal.Footer>
				</Modal.Content>
			</Modal.Root>
		</>
	);
});

CreateWebhook.displayName = "mantine-saas-kit/CreateWebhook";
