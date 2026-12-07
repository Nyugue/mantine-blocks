import { Code, type Factory, factory, SimpleGrid, Text, useProps } from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import type { DataTableProps } from "mantine-datatable";
import type { ReactNode } from "react";
import { type DateLike, formatElapsed, tabularStyle } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { RecordTable } from "../RecordTable/RecordTable";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import { StatusBadge } from "../StatusBadge/StatusBadge";

export interface WebhookDelivery {
	id: string | number;
	/** The event type that was sent */
	event: string;
	status: string;
	/** The HTTP status the endpoint answered with */
	responseStatus?: number | null;
	/** How long the endpoint took, in milliseconds */
	duration?: number | null;
	/** Which try this was, from 1 */
	attempt?: number;
	at: DateLike;
	/** When a failed or pending delivery is tried again, shown under its status */
	nextRetryAt?: DateLike | null;
	/** What was sent, such as the payload. With it or `response`, the row opens to show them. */
	request?: string | null;
	/** What the endpoint answered */
	response?: string | null;
}

export interface WebhookDeliveriesProps
	extends Pick<
		DataTableProps<WebhookDelivery>,
		| "withTableBorder"
		| "borderRadius"
		| "striped"
		| "highlightOnHover"
		| "fetching"
		| "minHeight"
		| "noRecordsText"
		| "onRowClick"
	> {
	deliveries: WebhookDelivery[];
	/** Adds a button that sends a delivery again. It may be async. */
	onReplay?: (delivery: WebhookDelivery) => unknown;
	/** Colours come from `BlocksProvider`'s `statuses` under this name @default "delivery" */
	statusNamespace?: string;
	/** Shown in the status badges, by status @default the status in words */
	statusLabels?: Record<string, string>;
	/** @default "Event" */
	eventLabel?: string;
	/** @default "Status" */
	statusLabel?: string;
	/** Heads the column and the answer in an open row @default "Response" */
	responseLabel?: string;
	/** Heads what was sent in an open row @default "Request" */
	requestLabel?: string;
	/** Before the time of the next try @default "Next retry" */
	nextRetryLabel?: string;
	/** @default "Attempt" */
	attemptLabel?: string;
	/** @default "Time" */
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
	ref: HTMLTableElement;
}>;

const defaultProps = {
	statusNamespace: "delivery",
	eventLabel: "Event",
	statusLabel: "Status",
	responseLabel: "Response",
	requestLabel: "Request",
	nextRetryLabel: "Next retry",
	attemptLabel: "Attempt",
	durationLabel: "Time",
	sentLabel: "Sent",
	replayLabel: "Send again",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<WebhookDeliveriesProps>;

const noLabels: Record<string, string> = {};
const detailed = (delivery: WebhookDelivery) => delivery.request != null || delivery.response != null;

export const WebhookDeliveries = factory<WebhookDeliveriesFactory>((_props) => {
	"use memo";

	const {
		deliveries,
		onReplay,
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

	return (
		<RecordTable<WebhookDelivery>
			records={deliveries}
			errorMessage={errorMessage}
			{...(others as object)}
			columns={[
				{ accessor: "event", title: eventLabel, render: (delivery) => <Code>{delivery.event}</Code> },
				{
					accessor: "status",
					title: statusLabel,
					render: (delivery) => (
						<div>
							<StatusBadge namespace={statusNamespace} value={delivery.status}>
								{statusLabels[delivery.status]}
							</StatusBadge>
							{delivery.nextRetryAt != null && (
								<Text size="xs" c="dimmed" mt={2}>
									{nextRetryLabel} <RelativeTime value={delivery.nextRetryAt} />
								</Text>
							)}
						</div>
					),
				},
				{
					accessor: "responseStatus",
					title: responseLabel,
					hidden: !deliveries.some((delivery) => delivery.responseStatus != null),
					render: (delivery) =>
						delivery.responseStatus != null && (
							<Code c={delivery.responseStatus >= 400 ? "danger" : undefined}>{delivery.responseStatus}</Code>
						),
				},
				{
					accessor: "attempt",
					title: attemptLabel,
					textAlign: "right",
					hidden: !deliveries.some((delivery) => delivery.attempt !== undefined),
				},
				{
					accessor: "duration",
					title: durationLabel,
					textAlign: "right",
					hidden: !deliveries.some((delivery) => delivery.duration != null),
					render: (delivery) => (
						<Text size="sm" style={tabularStyle}>
							{formatElapsed(delivery.duration, locale)}
						</Text>
					),
				},
				{ accessor: "at", title: sentLabel, render: (delivery) => <RelativeTime value={delivery.at} size="sm" /> },
			]}
			rowExpansion={
				deliveries.some(detailed)
					? {
							allowMultiple: true,
							expandable: ({ record }) => detailed(record),
							content: ({ record }) => (
								<SimpleGrid cols={{ base: 1, sm: 2 }} p="md" bg="var(--mantine-color-default-hover)">
									{[
										[requestLabel, record.request],
										[responseLabel, record.response],
									].map(
										([label, body]) =>
											body != null && (
												<div key={label}>
													<Text size="xs" fw={500} c="dimmed" mb={4}>
														{label}
													</Text>
													<Code block mah={240} style={{ overflow: "auto" }}>
														{body}
													</Code>
												</div>
											),
									)}
								</SimpleGrid>
							),
						}
					: undefined
			}
			rowActions={(delivery) => [
				onReplay && {
					label: replayLabel,
					icon: <IconRefresh size="1em" aria-hidden />,
					run: () => onReplay(delivery),
				},
			]}
		/>
	);
});

WebhookDeliveries.displayName = "mantine-blocks/WebhookDeliveries";
