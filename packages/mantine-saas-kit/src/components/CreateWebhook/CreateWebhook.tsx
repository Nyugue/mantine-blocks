import {
	Checkbox,
	Code,
	type Factory,
	factory,
	Stack,
	type StylesApiProps,
	TextInput,
	useProps,
	useStyles,
} from "@mantine/core";
import { type DialogStateProps, PermissionGate, useAsyncAction, useDialogState, withTrigger } from "mantine-blocks";
import { type MouseEvent, type ReactElement, type ReactNode, useId, useState } from "react";
import { SecretDialog } from "../../shared/SecretDialog";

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
	/** Creates the endpoint, with no `events` for every event. When it returns a signing `secret`, the dialog shows it once. It may be async: the dialog stays pending and shows the error if it throws. */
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
	/** The choice that sends every event @default "All events" */
	allEventsLabel?: string;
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
	allEventsLabel: "All events",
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
		allEventsLabel,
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
	const [allEvents, setAllEvents] = useState(false);
	const allValue = useId();
	const [secret, setSecret] = useState<string | null>(null);
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const trimmed = url.trim();
	const invalid = trimmed !== "" && !secure(trimmed);

	if (disabledReason)
		return children ? <PermissionGate disabledReason={disabledReason}>{children}</PermissionGate> : null;

	const reset = () => {
		setUrl("");
		setEvents([]);
		setAllEvents(false);
		setSecret(null);
		clearFailure();
	};

	const create = () =>
		run(async () => {
			const created = secretOf(await onCreate({ url: new URL(trimmed).href, events: allEvents ? [] : events }));

			if (created === null) setOpened(false);
			else setSecret(created);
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
				canCreate={secure(trimmed) && (allEvents || events.length > 0)}
				onCreate={create}
				getStyles={getStyles}
			>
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

				<Checkbox.Group
					label={eventsLabel}
					value={allEvents ? [allValue, ...eventTypes.map(({ value }) => value)] : events}
					onChange={(picked) => {
						if (allEvents || picked.includes(allValue)) setAllEvents(!allEvents);
						else setEvents(picked);
					}}
				>
					<Stack gap="xs" mt="xs" {...getStyles("events")}>
						<Checkbox value={allValue} label={allEventsLabel} disabled={pending} />
						{eventTypes.map(({ value, description }) => (
							<Checkbox
								key={value}
								value={value}
								label={<Code>{value}</Code>}
								description={description}
								disabled={pending || allEvents}
							/>
						))}
					</Stack>
				</Checkbox.Group>
			</SecretDialog>
		</>
	);
});

CreateWebhook.displayName = "mantine-saas-kit/CreateWebhook";
