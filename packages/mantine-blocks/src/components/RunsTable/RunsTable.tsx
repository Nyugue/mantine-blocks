import { type Factory, factory, Group, Progress, Text, Tooltip, useProps, VisuallyHidden } from "@mantine/core";
import { IconBan, IconDownload, IconRefresh } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { type DateLike, emptyValue, formatElapsed, formatNumber, formatPercent, tabularStyle } from "../../core/format";
import { useNow } from "../../hooks/useNow";
import { useStatusColor } from "../../hooks/useStatusColor";
import { type ActionAccess, accessTo } from "../../shared/access";
import { runColors } from "../../shared/runColors";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { RecordTable, type RecordTableColumn, type RecordTableProps, type RowAction } from "../RecordTable/RecordTable";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import { StatusBadge } from "../StatusBadge/StatusBadge";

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
	/** Why it failed, shown when its status is hovered or focused */
	error?: string | null;
	/** From 0 to 100 while it runs, which adds a progress bar beside its status */
	progress?: number;
	/** The file it made, such as an export, which adds a link to download it */
	fileUrl?: string;
}

export type RunsTableProps = Omit<RecordTableProps<Run>, "columns" | "records" | "rowActions" | "idAccessor"> & {
	/** Columns after the table's own, as `RecordTable` takes them */
	extraColumns?: RecordTableColumn<Run>[];
	/** A run's buttons after retry and cancel, as `RecordTable` takes them */
	rowActions?: RecordTableProps<Run>["rowActions"];
	runs: Run[];
	/** Adds a retry button to runs whose status is in `retryStatuses`. It may be async. */
	onRetry?: (run: Run) => unknown;
	/** Adds a cancel button, which asks first, to runs whose status is in `cancelStatuses`. It may be async. */
	onCancel?: (run: Run) => unknown;
	/** Whether the user may retry and cancel runs, for all of them or each action and run */
	access?: ActionAccess | ((action: "retry" | "cancel", run: Run) => ActionAccess);
	/** @default ["failed"] */
	retryStatuses?: string[];
	/** @default ["queued", "running"] */
	cancelStatuses?: string[];
	/** Statuses whose runs count their time up from `startedAt` until they have a `duration` @default ["running"] */
	runningStatuses?: string[];
	/** Colours come from `BlocksProvider`'s `statuses` under this name, or else the table's own @default "run" */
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
	/** @default (name) => `Download ${name}` */
	downloadLabel?: (name: string) => string;
	/** @default (name) => `Retry ${name}` */
	retryLabel?: (name: string) => string;
	/** @default (name) => `Cancel ${name}` */
	cancelLabel?: (name: string) => string;
	/** @default "It stops where it is and won't be retried." */
	cancelConsequence?: ReactNode;
};

export type RunsTableFactory = Factory<{
	props: RunsTableProps;
	ref: HTMLTableElement;
}>;

const defaultProps = {
	retryStatuses: ["failed"],
	cancelStatuses: ["queued", "running"],
	runningStatuses: ["running"],
	statusNamespace: "run",
	nameLabel: "Run",
	statusLabel: "Status",
	attemptLabel: "Attempt",
	attemptOfLabel: (_attempt: number, _maxAttempts: number, formattedAttempt: string, formattedMaxAttempts: string) =>
		`${formattedAttempt} / ${formattedMaxAttempts}`,
	startedLabel: "Started",
	durationLabel: "Duration",
	downloadLabel: (name: string) => `Download ${name}`,
	retryLabel: (name: string) => `Retry ${name}`,
	cancelLabel: (name: string) => `Cancel ${name}`,
	cancelConsequence: "It stops where it is and won't be retried.",
} satisfies Partial<RunsTableProps>;

const noLabels: Record<string, string> = {};

const retried = (run: Run) => run.maxAttempts !== undefined || (run.attempt ?? 1) > 1;

function Elapsed({ since, locale }: { since: DateLike; locale?: string }) {
	const now = useNow(1000);

	return now === null ? emptyValue : formatElapsed(Math.max(0, now - new Date(since).getTime()), locale);
}

export const RunsTable = factory<RunsTableFactory>((_props) => {
	"use memo";

	const {
		runs,
		onRetry,
		onCancel,
		access,
		retryStatuses,
		cancelStatuses,
		runningStatuses,
		statusNamespace,
		statusLabels = noLabels,
		nameLabel,
		statusLabel,
		attemptLabel,
		attemptOfLabel,
		startedLabel,
		durationLabel,
		downloadLabel,
		retryLabel,
		cancelLabel,
		cancelConsequence,
		extraColumns = [],
		rowActions,
		...others
	} = useProps("RunsTable", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const colorOf = useStatusColor(statusNamespace, runColors);

	const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
		value,
		label,
		color: runColors[value],
	}));

	const gated = (action: "retry" | "cancel", run: Run, entry: RowAction) => {
		const { allowed, disabledReason } = accessTo(access, action, run);

		return allowed && { ...entry, disabledReason };
	};

	return (
		<RecordTable<Run>
			records={runs}
			detailsTitle={(run) => run.name}
			{...(others as object)}
			columns={[
				{ accessor: "name", title: nameLabel, noWrap: false },
				{
					accessor: "status",
					title: statusLabel,
					type: "enum",
					options: statusOptions,
					statusNamespace,
					render: (run) => {
						const badge = (
							<StatusBadge namespace={statusNamespace} colors={runColors} value={run.status}>
								{statusLabels[run.status]}
							</StatusBadge>
						);

						const status = run.error ? (
							<>
								<Tooltip label={run.error} multiline events={{ hover: true, focus: true, touch: true }}>
									{badge}
								</Tooltip>
								<VisuallyHidden>{run.error}</VisuallyHidden>
							</>
						) : (
							badge
						);

						if (run.progress === undefined || !runningStatuses.includes(run.status)) {
							return status;
						}

						return (
							<Group gap="xs" wrap="nowrap">
								{status}
								{/* eslint-disable-next-line blocks/no-local-design -- a cell gives a bar no width of its own, so it keeps a short one beside its percent */}
								<Progress value={run.progress} color={colorOf(run.status)} w={64} aria-hidden />
								<Text size="detail" c="dimmed" style={tabularStyle}>
									{formatPercent(run.progress / 100, { locale, decimals: 0 })}
								</Text>
							</Group>
						);
					},
				},
				{
					accessor: "attempt",
					title: attemptLabel,
					hidden: !runs.some(retried),
					visibleFrom: "sm",
					render: (run) =>
						retried(run) ? (
							<Text style={tabularStyle}>
								{run.maxAttempts === undefined
									? formatNumber(run.attempt, { locale })
									: attemptOfLabel(
											run.attempt ?? 1,
											run.maxAttempts,
											formatNumber(run.attempt ?? 1, { locale }),
											formatNumber(run.maxAttempts, { locale }),
										)}
							</Text>
						) : (
							emptyValue
						),
				},
				{
					accessor: "startedAt",
					title: startedLabel,
					visibleFrom: "sm",
					render: (run) => <RelativeTime value={run.startedAt} />,
				},
				{
					accessor: "duration",
					title: durationLabel,
					textAlign: "right",
					visibleFrom: "xs",
					render: (run) => (
						<Text style={tabularStyle}>
							{run.duration == null && run.startedAt != null && runningStatuses.includes(run.status) ? (
								<Elapsed since={run.startedAt} locale={locale} />
							) : (
								formatElapsed(run.duration, locale)
							)}
						</Text>
					),
				},
				...extraColumns,
			]}
			rowActions={(run) => [
				run.fileUrl !== undefined && {
					label: downloadLabel(run.name),
					icon: <IconDownload size="1em" aria-hidden />,
					href: run.fileUrl,
					target: "_blank",
				},
				onRetry &&
					retryStatuses.includes(run.status) &&
					gated("retry", run, {
						label: retryLabel(run.name),
						icon: <IconRefresh size="1em" aria-hidden />,
						run: () => onRetry(run),
					}),
				onCancel &&
					cancelStatuses.includes(run.status) &&
					gated("cancel", run, {
						label: cancelLabel(run.name),
						icon: <IconBan size="1em" aria-hidden />,
						tone: "danger",
						confirm: cancelConsequence,
						run: () => onCancel(run),
					}),
				...(rowActions?.(run) ?? []),
			]}
		/>
	);
});

RunsTable.displayName = "mantine-blocks/RunsTable";
