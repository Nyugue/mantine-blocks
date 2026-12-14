import {
	Button,
	Code,
	type Factory,
	factory,
	Group,
	OverflowList,
	Popover,
	Stack,
	Switch,
	Text,
	useProps,
} from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import {
	type DateLike,
	formatNumber,
	RecordTable,
	type RecordTableProps,
	RelativeTime,
	StatusBadge,
	TruncatedText,
	tabularStyle,
	useAsyncAction,
	useFormatSettings,
} from "mantine-blocks";
import { type ReactNode, useOptimistic } from "react";

export interface WebhookEndpoint {
	id: string | number;
	url: string;
	/** Shown over the URL, to tell endpoints apart */
	name?: string;
	/** The event types it receives, shown as they are. None means every event. */
	events: string[];
	enabled: boolean;
	lastDeliveryAt?: DateLike | null;
	/** How its last delivery went, coloured through `statusNamespace` */
	lastStatus?: string;
}

export type WebhooksTableProps = Omit<
	RecordTableProps<WebhookEndpoint>,
	"columns" | "records" | "rowActions" | "errorMessage" | "idAccessor" | "onToggle"
> & {
	endpoints: WebhookEndpoint[];
	/** Makes the enabled column a switch. It may be async. */
	onToggle?: (endpoint: WebhookEndpoint, enabled: boolean) => unknown;
	/** Adds a button to remove an endpoint, which asks first and may be async */
	onRemove?: (endpoint: WebhookEndpoint) => unknown;
	/** Colours of `lastStatus` come from `BlocksProvider`'s `statuses` under this name @default "delivery" */
	statusNamespace?: string;
	/** Shown in the status badges, by status @default the status in words */
	statusLabels?: Record<string, string>;
	/** @default "Endpoint" */
	endpointLabel?: string;
	/** @default "Events" */
	eventsLabel?: string;
	/** For an endpoint with no event types @default "All events" */
	allEventsLabel?: string;
	/** The most event types a row shows, fewer when they don't fit, before it counts the rest @default 3 */
	maxEvents?: number;
	/** Names the button that shows the rest @default (count, formatted) => `${formatted} more events` */
	moreEventsLabel?: (count: number, formatted: string) => string;
	/** @default "Last delivery" */
	lastDeliveryLabel?: string;
	/** For an endpoint that never received anything @default "Never" */
	neverLabel?: string;
	/** @default "Enabled" */
	enabledLabel?: string;
	/** For an endpoint that is off, when there is no switch @default "Disabled" */
	disabledLabel?: string;
	/** Names the button and its confirmation @default (url) => `Remove ${url}` */
	removeLabel?: (url: string) => string;
	/** @default "It stops receiving events straight away." */
	removeConsequence?: ReactNode;
	/** Shown when an action throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
};

export type WebhooksTableFactory = Factory<{
	props: WebhooksTableProps;
	ref: HTMLTableElement;
}>;

const defaultProps = {
	statusNamespace: "delivery",
	endpointLabel: "Endpoint",
	eventsLabel: "Events",
	allEventsLabel: "All events",
	maxEvents: 3,
	moreEventsLabel: (_count: number, formatted: string) => `${formatted} more events`,
	lastDeliveryLabel: "Last delivery",
	neverLabel: "Never",
	enabledLabel: "Enabled",
	disabledLabel: "Disabled",
	removeLabel: (url: string) => `Remove ${url}`,
	removeConsequence: "It stops receiving events straight away.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<WebhooksTableProps>;

const noLabels: Record<string, string> = {};

interface EnabledCellProps {
	endpoint: WebhookEndpoint;
	label: string;
	errorMessage: ReactNode;
	onToggle: (endpoint: WebhookEndpoint, enabled: boolean) => unknown;
}

function EnabledCell({ endpoint, label, errorMessage, onToggle }: EnabledCellProps) {
	const { pending, failure, run } = useAsyncAction(errorMessage);
	const [enabled, setEnabled] = useOptimistic(endpoint.enabled);

	return (
		<Switch
			aria-label={label}
			checked={enabled}
			disabled={pending}
			error={failure}
			onChange={(event) => {
				const next = event.currentTarget.checked;

				run(async () => {
					setEnabled(next);
					await onToggle(endpoint, next);
				});
			}}
			onClick={(event) => event.stopPropagation()}
		/>
	);
}

export const WebhooksTable = factory<WebhooksTableFactory>((_props) => {
	"use memo";

	const {
		endpoints,
		onToggle,
		onRemove,
		statusNamespace,
		statusLabels = noLabels,
		endpointLabel,
		eventsLabel,
		allEventsLabel,
		maxEvents,
		moreEventsLabel,
		lastDeliveryLabel,
		neverLabel,
		enabledLabel,
		disabledLabel,
		removeLabel,
		removeConsequence,
		errorMessage,
		...others
	} = useProps("WebhooksTable", defaultProps, _props);

	const [{ locale }] = useFormatSettings();

	return (
		<RecordTable<WebhookEndpoint>
			records={endpoints}
			errorMessage={errorMessage}
			detailsTitle={(endpoint) => endpoint.name ?? endpoint.url}
			{...(others as object)}
			columns={[
				{
					accessor: "url",
					title: endpointLabel,
					render: (endpoint) => (
						<div>
							{endpoint.name && (
								<Text size="sm" fw={500}>
									{endpoint.name}
								</Text>
							)}
							<TruncatedText
								value={endpoint.url}
								size={endpoint.name ? "xs" : "sm"}
								c={endpoint.name ? "dimmed" : undefined}
								ff="monospace"
							/>
						</div>
					),
				},
				{
					accessor: "events",
					title: eventsLabel,
					noWrap: false,
					width: "40%",
					render: (endpoint) =>
						endpoint.events.length === 0 ? (
							<Text size="sm" c="dimmed">
								{allEventsLabel}
							</Text>
						) : (
							<OverflowList
								data={endpoint.events}
								maxVisibleItems={maxEvents}
								gap="xs"
								renderItem={(event) => <Code key={event}>{event}</Code>}
								renderOverflow={(hidden) => (
									<Popover withArrow shadow="md">
										<Popover.Target>
											<Button
												size="compact-xs"
												variant="subtle"
												color="neutral"
												style={tabularStyle}
												aria-label={moreEventsLabel(hidden.length, formatNumber(hidden.length, { locale }))}
												onClick={(event) => event.stopPropagation()}
											>
												+{formatNumber(hidden.length, { locale })}
											</Button>
										</Popover.Target>
										<Popover.Dropdown>
											<Stack gap="xs" align="flex-start">
												{hidden.map((event) => (
													<Code key={event}>{event}</Code>
												))}
											</Stack>
										</Popover.Dropdown>
									</Popover>
								)}
							/>
						),
				},
				{
					accessor: "lastDeliveryAt",
					title: lastDeliveryLabel,
					hidden: !endpoints.some((endpoint) => endpoint.lastDeliveryAt != null),
					render: (endpoint) =>
						endpoint.lastDeliveryAt ? (
							<Group gap="xs" wrap="nowrap" miw="max-content">
								{endpoint.lastStatus !== undefined && (
									<StatusBadge namespace={statusNamespace} value={endpoint.lastStatus}>
										{statusLabels[endpoint.lastStatus]}
									</StatusBadge>
								)}
								<RelativeTime value={endpoint.lastDeliveryAt} size="sm" />
							</Group>
						) : (
							<Text size="sm" c="dimmed">
								{neverLabel}
							</Text>
						),
				},
				{
					accessor: "enabled",
					title: enabledLabel,
					render: (endpoint) =>
						onToggle ? (
							<EnabledCell
								endpoint={endpoint}
								label={`${enabledLabel}: ${endpoint.name ?? endpoint.url}`}
								errorMessage={errorMessage}
								onToggle={onToggle}
							/>
						) : (
							<Text size="sm" c={endpoint.enabled ? undefined : "dimmed"}>
								{endpoint.enabled ? enabledLabel : disabledLabel}
							</Text>
						),
				},
			]}
			rowActions={(endpoint) => [
				onRemove && {
					label: removeLabel(endpoint.name ?? endpoint.url),
					icon: <IconTrash size="1em" aria-hidden />,
					tone: "danger",
					confirm: removeConsequence,
					run: () => onRemove(endpoint),
				},
			]}
		/>
	);
});

WebhooksTable.displayName = "mantine-saas-kit/WebhooksTable";
