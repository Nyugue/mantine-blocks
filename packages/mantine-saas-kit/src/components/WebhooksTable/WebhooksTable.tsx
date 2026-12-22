import {
	Box,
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
	Tooltip,
	useProps,
	VisuallyHidden,
} from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import {
	type ActionAccess,
	accessTo,
	type DateLike,
	formatNumber,
	RecordTable,
	RelativeTime,
	StatusBadge,
	TruncatedText,
	tabularStyle,
	useAsyncAction,
	useFormatSettings,
} from "mantine-blocks";
import { type ReactNode, useId, useOptimistic } from "react";
import { gatedAction } from "../../shared/access";
import { saasStatuses } from "../../shared/statuses";
import type { TableBlockProps } from "../../shared/tableProps";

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

export type WebhooksTableProps = Omit<TableBlockProps<WebhookEndpoint>, "onToggle"> & {
	endpoints: WebhookEndpoint[];
	/** Makes the enabled column a switch. It may be async. */
	onToggle?: (endpoint: WebhookEndpoint, enabled: boolean) => unknown;
	/** Adds a button to remove an endpoint, which asks first and may be async */
	onRemove?: (endpoint: WebhookEndpoint) => unknown;
	/** Whether the user may toggle and remove endpoints, for all of them or each action and endpoint */
	access?: ActionAccess | ((action: "toggle" | "remove", endpoint: WebhookEndpoint) => ActionAccess);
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
	/** Names the button that shows the rest @default (count, formatted) => `${formatted} more ${count === 1 ? "event" : "events"}` */
	moreEventsLabel?: (count: number, formatted: string) => string;
	/** @default "Last delivery" */
	lastDeliveryLabel?: string;
	/** For an endpoint that never received anything @default "Never" */
	neverLabel?: string;
	/** @default "Enabled" */
	enabledLabel?: string;
	/** For an endpoint that is off, when there is no switch @default "Disabled" */
	disabledLabel?: string;
	/** Accessible name of an endpoint's switch, with its name or URL @default (name) => `Enabled: ${name}` */
	toggleLabel?: (name: string) => string;
	/** Names the button and its confirmation, with the endpoint's name or URL @default (name) => `Remove ${name}` */
	removeLabel?: (name: string) => string;
	/** @default "It stops receiving events straight away." */
	removeConsequence?: ReactNode;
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
	moreEventsLabel: (count: number, formatted: string) => `${formatted} more ${count === 1 ? "event" : "events"}`,
	lastDeliveryLabel: "Last delivery",
	neverLabel: "Never",
	enabledLabel: "Enabled",
	disabledLabel: "Disabled",
	toggleLabel: (name: string) => `Enabled: ${name}`,
	removeLabel: (name: string) => `Remove ${name}`,
	removeConsequence: "It stops receiving events straight away.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<WebhooksTableProps>;

const noLabels: Record<string, string> = {};

/** Names an endpoint without a name, as endpoints on one host differ by their path */
const hostAndPath = (url: string) => {
	if (!URL.canParse(url)) {
		return url;
	}

	const { host, pathname } = new URL(url);

	return pathname === "/" ? host : `${host}${pathname}`;
};

interface EnabledCellProps {
	endpoint: WebhookEndpoint;
	label: string;
	errorMessage: ReactNode;
	onToggle: (endpoint: WebhookEndpoint, enabled: boolean) => unknown;
}

function LockedSwitch({ enabled, label, reason }: { enabled: boolean; label: string; reason: ReactNode }) {
	const id = useId();

	return (
		<>
			<Tooltip label={reason} withArrow events={{ hover: true, focus: true, touch: true }}>
				<Box w="fit-content">
					<Switch
						aria-label={label}
						aria-describedby={id}
						aria-disabled
						data-disabled
						readOnly
						checked={enabled}
						onClick={(event) => event.stopPropagation()}
					/>
				</Box>
			</Tooltip>
			<VisuallyHidden id={id}>{reason}</VisuallyHidden>
		</>
	);
}

function EnabledCell({ endpoint, label, errorMessage, onToggle }: EnabledCellProps) {
	const [enabled, setEnabled] = useOptimistic(endpoint.enabled);

	const { pending, failure, run } = useAsyncAction(errorMessage);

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
		access,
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
		toggleLabel,
		removeLabel,
		removeConsequence,
		errorMessage,
		extraColumns = [],
		rowActions,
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
					width: "30%",
					render: (endpoint) => (
						<div>
							<TruncatedText
								value={endpoint.name ?? hostAndPath(endpoint.url)}
								mode="middle"
								monospace={false}
								display="grid"
								fw={500}
							/>
							<TruncatedText value={endpoint.url} mode="middle" size="xs" c="dimmed" />
						</div>
					),
				},
				{
					accessor: "events",
					title: eventsLabel,
					width: "30%",
					visibleFrom: "xs",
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
					visibleFrom: "xs",
					hidden: !endpoints.some((endpoint) => endpoint.lastDeliveryAt != null),
					render: (endpoint) =>
						endpoint.lastDeliveryAt ? (
							<Group gap="xs" wrap="nowrap" miw="max-content">
								{endpoint.lastStatus !== undefined && (
									<StatusBadge namespace={statusNamespace} colors={saasStatuses.delivery} value={endpoint.lastStatus}>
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
					render: (endpoint) => {
						const { allowed, disabledReason } = accessTo(access, "toggle", endpoint);

						if (!onToggle || !allowed) {
							return (
								<Text size="sm" c={endpoint.enabled ? undefined : "dimmed"}>
									{endpoint.enabled ? enabledLabel : disabledLabel}
								</Text>
							);
						}

						const label = toggleLabel(endpoint.name ?? endpoint.url);

						if (disabledReason) {
							return <LockedSwitch enabled={endpoint.enabled} label={label} reason={disabledReason} />;
						}

						return <EnabledCell endpoint={endpoint} label={label} errorMessage={errorMessage} onToggle={onToggle} />;
					},
				},
				...extraColumns,
			]}
			rowActions={(endpoint) => [
				onRemove &&
					gatedAction(access, "remove", endpoint, {
						label: removeLabel(endpoint.name ?? endpoint.url),
						icon: <IconTrash size="1em" aria-hidden />,
						tone: "danger",
						confirm: removeConsequence,
						run: () => onRemove(endpoint),
					}),
				...(rowActions?.(endpoint) ?? []),
			]}
		/>
	);
});

WebhooksTable.displayName = "mantine-saas-kit/WebhooksTable";
