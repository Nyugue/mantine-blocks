import { type Factory, Flex, factory, SegmentedControl, Stack, Text, useProps } from "@mantine/core";
import { useInterval, useUncontrolled } from "@mantine/hooks";
import { IconPlayerStopFilled, IconRefresh } from "@tabler/icons-react";
import {
	type DateLike,
	emptyValue,
	formatElapsed,
	formatNumber,
	humanize,
	RecordTable,
	type RecordTableProps,
	RelativeTime,
	TruncatedText,
	tabularStyle,
	useFormatSettings,
} from "mantine-blocks";
import { type ReactNode, useEffect, useState } from "react";
import { visibleFrom } from "../../shared/visibleFrom";

export interface Run {
	id: string | number;
	/** What ran, such as a job's or a workflow's name */
	name: string;
	status: string;
	/** Which try this is, from 1 */
	attempt?: number;
	maxAttempts?: number;
	startedAt?: DateLike | null;
	/** How long it ran, in milliseconds */
	duration?: number | null;
	/** Why it failed, shown under the name */
	error?: string | null;
}

export type RunsTableProps = Omit<
	RecordTableProps<Run>,
	"columns" | "records" | "rowActions" | "errorMessage" | "idAccessor"
> & {
	runs: Run[];
	/** Adds a retry button to runs whose status is in `retryStatuses`. It may be async. */
	onRetry?: (run: Run) => unknown;
	/** Adds a cancel button, which asks first, to runs whose status is in `cancelStatuses`. It may be async. */
	onCancel?: (run: Run) => unknown;
	/** @default ["failed"] */
	retryStatuses?: string[];
	/** @default ["queued", "running"] */
	cancelStatuses?: string[];
	/** Statuses whose runs count their time up from `startedAt` until they have a `duration` @default ["running"] */
	runningStatuses?: string[];
	/** Shows a switch over the table that keeps the runs of one status */
	statuses?: string[];
	/** The status the switch keeps, or `null` for every run */
	status?: string | null;
	/** @default null */
	defaultStatus?: string | null;
	onStatusChange?: (status: string | null) => void;
	/** The switch's choice for every run @default "All" */
	allLabel?: string;
	/** Colours come from `BlocksProvider`'s `statuses` under this name @default "run" */
	statusNamespace?: string;
	/** Shown in the status badges, by status @default the status in words */
	statusLabels?: Record<string, string>;
	/** @default "Run" */
	nameLabel?: string;
	/** @default "Status" */
	statusLabel?: string;
	/** @default "Attempt" */
	attemptLabel?: string;
	/** A run's attempt out of the most it gets @default (attempt, maxAttempts, formattedAttempt, formattedMaxAttempts) => `${formattedAttempt} / ${formattedMaxAttempts}` */
	attemptOfLabel?: (
		attempt: number,
		maxAttempts: number,
		formattedAttempt: string,
		formattedMaxAttempts: string,
	) => string;
	/** @default "Started" */
	startedLabel?: string;
	/** @default "Duration" */
	durationLabel?: string;
	/** @default (name) => `Retry ${name}` */
	retryLabel?: (name: string) => string;
	/** @default (name) => `Cancel ${name}` */
	cancelLabel?: (name: string) => string;
	/** @default "It stops where it is and won't be retried." */
	cancelConsequence?: ReactNode;
	/** Shown when an action throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
};

export type RunsTableFactory = Factory<{
	props: RunsTableProps;
	ref: HTMLTableElement;
}>;

const defaultProps = {
	retryStatuses: ["failed"],
	cancelStatuses: ["queued", "running"],
	runningStatuses: ["running"],
	defaultStatus: null,
	allLabel: "All",
	statusNamespace: "run",
	nameLabel: "Run",
	statusLabel: "Status",
	attemptLabel: "Attempt",
	attemptOfLabel: (_attempt: number, _maxAttempts: number, formattedAttempt: string, formattedMaxAttempts: string) =>
		`${formattedAttempt} / ${formattedMaxAttempts}`,
	startedLabel: "Started",
	durationLabel: "Duration",
	retryLabel: (name: string) => `Retry ${name}`,
	cancelLabel: (name: string) => `Cancel ${name}`,
	cancelConsequence: "It stops where it is and won't be retried.",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<RunsTableProps>;

const noLabels: Record<string, string> = {};
const all = "";

function Elapsed({ since, locale }: { since: DateLike; locale?: string }) {
	const [now, setNow] = useState<number | null>(null);

	useEffect(() => setNow(Date.now()), []);
	useInterval(() => setNow(Date.now()), 1000, { autoInvoke: true });

	return now === null ? emptyValue : formatElapsed(Math.max(0, now - new Date(since).getTime()), locale);
}

export const RunsTable = factory<RunsTableFactory>((_props) => {
	"use memo";

	const {
		runs,
		onRetry,
		onCancel,
		retryStatuses,
		cancelStatuses,
		runningStatuses,
		statuses,
		status,
		defaultStatus,
		onStatusChange,
		allLabel,
		statusNamespace,
		statusLabels = noLabels,
		nameLabel,
		statusLabel,
		attemptLabel,
		attemptOfLabel,
		startedLabel,
		durationLabel,
		retryLabel,
		cancelLabel,
		cancelConsequence,
		errorMessage,
		...others
	} = useProps("RunsTable", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({ value, label }));

	const [shownStatus, setShownStatus] = useUncontrolled({
		value: status,
		defaultValue: defaultStatus,
		onChange: onStatusChange,
	});
	const shown = shownStatus === null ? runs : runs.filter((run) => run.status === shownStatus);

	const table = (
		<RecordTable<Run>
			records={shown}
			errorMessage={errorMessage}
			{...(others as object)}
			columns={[
				{
					accessor: "name",
					title: nameLabel,
					noWrap: false,
					render: (run) => (
						<div>
							<Flex columnGap="xs" wrap="wrap" align="baseline">
								<Text size="sm" fw={500}>
									{run.name}
								</Text>
								<Text size="xs" c="dimmed" ff="monospace">
									{run.id}
								</Text>
							</Flex>
							{run.error && <TruncatedText value={run.error} size="xs" c="danger" />}
						</div>
					),
				},
				{ accessor: "status", title: statusLabel, type: "enum", options: statusOptions, statusNamespace },
				{
					accessor: "attempt",
					title: attemptLabel,
					textAlign: "right",
					hidden: !runs.some((run) => run.attempt !== undefined),
					visibleMediaQuery: visibleFrom("sm"),
					render: (run) =>
						run.attempt !== undefined && (
							<Text size="sm" style={tabularStyle}>
								{run.maxAttempts === undefined
									? formatNumber(run.attempt, { locale })
									: attemptOfLabel(
											run.attempt,
											run.maxAttempts,
											formatNumber(run.attempt, { locale }),
											formatNumber(run.maxAttempts, { locale }),
										)}
							</Text>
						),
				},
				{
					accessor: "startedAt",
					title: startedLabel,
					visibleMediaQuery: visibleFrom("sm"),
					render: (run) => <RelativeTime value={run.startedAt} size="sm" />,
				},
				{
					accessor: "duration",
					title: durationLabel,
					textAlign: "right",
					visibleMediaQuery: visibleFrom("xs"),
					render: (run) => (
						<Text size="sm" style={tabularStyle}>
							{run.duration == null && run.startedAt != null && runningStatuses.includes(run.status) ? (
								<Elapsed since={run.startedAt} locale={locale} />
							) : (
								formatElapsed(run.duration, locale)
							)}
						</Text>
					),
				},
			]}
			rowActions={(run) => [
				onRetry &&
					retryStatuses.includes(run.status) && {
						label: retryLabel(run.name),
						icon: <IconRefresh size="1em" aria-hidden />,
						run: () => onRetry(run),
					},
				onCancel &&
					cancelStatuses.includes(run.status) && {
						label: cancelLabel(run.name),
						icon: <IconPlayerStopFilled size="1em" aria-hidden />,
						tone: "danger",
						confirm: cancelConsequence,
						run: () => onCancel(run),
					},
			]}
		/>
	);

	if (!statuses) return table;

	return (
		<Stack gap="sm">
			<SegmentedControl
				size="xs"
				w="fit-content"
				value={shownStatus ?? all}
				onChange={(next) => setShownStatus(next === all ? null : next)}
				data={[
					{ value: all, label: allLabel },
					...statuses.map((value) => ({ value, label: statusLabels[value] ?? humanize(value) })),
				]}
			/>
			{table}
		</Stack>
	);
});

RunsTable.displayName = "mantine-saas-kit/RunsTable";
