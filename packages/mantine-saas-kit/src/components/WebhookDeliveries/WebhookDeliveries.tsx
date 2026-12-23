import { JsonViewer } from "@mantine/code-highlight";
import { Button, Code, type Factory, factory, Group, Stack, Text, Title, useProps } from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import {
	type ActionAccess,
	accessTo,
	type DateLike,
	DateText,
	formatElapsed,
	ListRow,
	PermissionGate,
	RecordDetails,
	RelativeTime,
	SplitView,
	type SplitViewProps,
	StatusBadge,
	tabularStyle,
	useAsyncAction,
	useFormatSettings,
} from "mantine-blocks";
import { Fragment, type ReactNode } from "react";
import { saasStatuses } from "../../shared/statuses";

export interface WebhookDelivery {
	id: string | number;
	/** The event type that was sent */
	event: string;
	/** The endpoint's name or URL, shown with it in a list of several endpoints' deliveries */
	endpoint?: string;
	status: string;
	/** The HTTP status the endpoint answered with */
	responseStatus?: number | null;
	/** How long the endpoint took, in milliseconds */
	duration?: number | null;
	/** Which try this was, from 1 */
	attempt?: number;
	sentAt: DateLike;
	/** When a failed or pending delivery is tried again, shown under its status */
	nextRetryAt?: DateLike | null;
	/** What was sent, such as the payload */
	request?: Record<string, unknown> | null;
	/** What the endpoint answered */
	response?: Record<string, unknown> | null;
}

export interface WebhookDeliveriesProps
	extends Omit<SplitViewProps<WebhookDelivery>, "items" | "itemKey" | "renderItem" | "children"> {
	deliveries: WebhookDelivery[];
	/** Draws a delivery's row in the list, in place of the event, the time and the status */
	renderDelivery?: SplitViewProps<WebhookDelivery>["renderItem"];
	/** Adds a button that sends a delivery again. It may be async. */
	onReplay?: (delivery: WebhookDelivery) => unknown;
	/** Whether the user may send deliveries again, for all of them or each delivery */
	access?: ActionAccess | ((action: "replay", delivery: WebhookDelivery) => ActionAccess);
	/** Colours come from `BlocksProvider`'s `statuses` under this name @default "delivery" */
	statusNamespace?: string;
	/** Shown in the status badges, by status @default the status in words */
	statusLabels?: Record<string, string>;
	/** In place of the details while no delivery is picked @default "Pick a delivery to see what was sent and what came back" */
	emptyDetail?: ReactNode;
	/** @default "Event" */
	eventLabel?: string;
	/** @default "Status" */
	statusLabel?: string;
	/** Heads the answer @default "Response" */
	responseLabel?: string;
	/** Heads what was sent @default "Request" */
	requestLabel?: string;
	/** Before the time of the next try @default "Next retry" */
	nextRetryLabel?: string;
	/** @default "Attempt" */
	attemptLabel?: string;
	/** @default "Duration" */
	durationLabel?: string;
	/** @default "Sent" */
	sentLabel?: string;
	/** @default "Send again" */
	replayLabel?: string;
	/** Shown when `onReplay` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type WebhookDeliveriesFactory = Factory<{
	props: WebhookDeliveriesProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	// eslint-disable-next-line blocks/no-local-design -- tall enough for a delivery's request and response, which the app changes with `mah` or `h`
	mah: "30rem",
	emptyDetail: "Pick a delivery to see what was sent and what came back",
	statusNamespace: "delivery",
	eventLabel: "Event",
	statusLabel: "Status",
	responseLabel: "Response",
	requestLabel: "Request",
	nextRetryLabel: "Next retry",
	attemptLabel: "Attempt",
	durationLabel: "Duration",
	sentLabel: "Sent",
	replayLabel: "Send again",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<WebhookDeliveriesProps>;

const noLabels: Record<string, string> = {};

function breakAfterSeparators(text: string) {
	let offset = 0;

	return text.split(/(?<=[._])/).map((part) => {
		const key = offset;

		offset += part.length;

		return (
			<Fragment key={key}>
				{part}
				<wbr />
			</Fragment>
		);
	});
}

export const WebhookDeliveries = factory<WebhookDeliveriesFactory>((_props) => {
	"use memo";

	const {
		deliveries,
		renderDelivery,
		onReplay,
		access,
		statusNamespace,
		statusLabels = noLabels,
		eventLabel,
		statusLabel,
		responseLabel,
		requestLabel,
		nextRetryLabel,
		attemptLabel,
		durationLabel,
		sentLabel,
		replayLabel,
		errorMessage,
		...others
	} = useProps("WebhookDeliveries", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const { pending, failure, key: replaying, run } = useAsyncAction<WebhookDelivery["id"]>(errorMessage);

	const badge = (delivery: WebhookDelivery) => (
		<StatusBadge namespace={statusNamespace} colors={saasStatuses.delivery} value={delivery.status}>
			{statusLabels[delivery.status]}
		</StatusBadge>
	);

	return (
		<SplitView<WebhookDelivery>
			items={deliveries}
			{...others}
			renderItem={
				renderDelivery ??
				((delivery) => (
					<ListRow
						label={
							<Text span inherit ff="monospace">
								{delivery.event}
							</Text>
						}
						description={
							<>
								{delivery.endpoint && `${delivery.endpoint} · `}
								<RelativeTime value={delivery.sentAt} inherit />
								{delivery.responseStatus != null && ` · ${delivery.responseStatus}`}
							</>
						}
						rightSection={badge(delivery)}
					/>
				))
			}
		>
			{(delivery) => (
				<Stack key={delivery.id} p="lg" gap="md">
					<Group justify="space-between" align="flex-start" wrap="nowrap">
						<div>
							<Text size="detail" c="dimmed">
								{eventLabel}
							</Text>
							<Title order={3} ff="monospace" style={{ overflowWrap: "anywhere" }}>
								{breakAfterSeparators(delivery.event)}
							</Title>
							{delivery.endpoint && (
								<Text c="dimmed" style={{ overflowWrap: "anywhere" }}>
									{delivery.endpoint}
								</Text>
							)}
						</div>
						{onReplay && (
							<PermissionGate {...accessTo(access, "replay", delivery)}>
								<Button
									flex="none"
									leftSection={<IconRefresh size="1em" aria-hidden />}
									loading={pending && replaying === delivery.id}
									disabled={pending && replaying !== delivery.id}
									onClick={() => run(() => onReplay(delivery), delivery.id)}
								>
									{replayLabel}
								</Button>
							</PermissionGate>
						)}
					</Group>

					{failure && replaying === delivery.id && (
						<Text c="danger" role="alert">
							{failure}
						</Text>
					)}

					<RecordDetails>
						<RecordDetails.Item label={statusLabel}>{badge(delivery)}</RecordDetails.Item>
						<RecordDetails.Item label={sentLabel}>
							<DateText value={delivery.sentAt} format="datetime" />
						</RecordDetails.Item>
						<RecordDetails.Item label={nextRetryLabel}>
							{delivery.nextRetryAt != null && <RelativeTime value={delivery.nextRetryAt} />}
						</RecordDetails.Item>
						<RecordDetails.Item label={responseLabel}>
							{delivery.responseStatus != null && (
								<Code c={delivery.responseStatus >= 400 ? "danger" : undefined}>{delivery.responseStatus}</Code>
							)}
						</RecordDetails.Item>
						<RecordDetails.Item label={attemptLabel}>{delivery.attempt}</RecordDetails.Item>
						<RecordDetails.Item label={durationLabel}>
							{delivery.duration != null && (
								<Text style={tabularStyle}>{formatElapsed(delivery.duration, locale)}</Text>
							)}
						</RecordDetails.Item>
					</RecordDetails>

					{delivery.request != null && (
						<div>
							<Text fw={500} mb="xs">
								{requestLabel}
							</Text>
							<JsonViewer value={delivery.request} defaultExpandDepth={5} />
						</div>
					)}

					{delivery.response != null && (
						<div>
							<Text fw={500} mb="xs">
								{responseLabel}
							</Text>
							<JsonViewer value={delivery.response} defaultExpandDepth={5} />
						</div>
					)}
				</Stack>
			)}
		</SplitView>
	);
});

WebhookDeliveries.displayName = "mantine-saas-kit/WebhookDeliveries";
