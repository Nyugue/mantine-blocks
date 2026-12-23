import {
	Code,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Progress,
	Text,
	Timeline,
	type TimelineProps,
	useProps,
} from "@mantine/core";
import type { ReactNode } from "react";
import { type DateLike, formatElapsed, formatNumber } from "../../core/format";
import { useStatusColor } from "../../hooks/useStatusColor";
import { runColors } from "../../shared/runColors";
import { useFormatSettings } from "../../theme/BlocksProvider";
import { DateText } from "../DateText/DateText";
import { StatusBadge } from "../StatusBadge/StatusBadge";

export interface RunAttempt {
	/** Which try it was, from 1 */
	number: number;
	status: string;
	startedAt?: DateLike | null;
	/** How long it ran, in milliseconds */
	duration?: number | null;
	/** What it failed with, such as a message or a stack trace */
	error?: string | null;
}

export interface RunAttemptsProps
	extends Omit<TimelineProps, "children" | "active">,
		ElementProps<"div", "children" | "color"> {
	attempts: RunAttempt[];
	/** Colours come from `BlocksProvider`'s `statuses` under this name @default "run" */
	statusNamespace?: string;
	/** Shown in the status badges, by status @default the status in words */
	statusLabels?: Record<string, string>;
	/** Each attempt's title @default (number, formattedNumber) => `Attempt ${formattedNumber}` */
	attemptTitle?: (number: number, formattedNumber: string) => string;
	/** Draws an attempt under its label and status, in place of the time, the bar and the error */
	renderAttempt?: (attempt: RunAttempt) => ReactNode;
}

export type RunAttemptsFactory = Factory<{
	props: RunAttemptsProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	statusNamespace: "run",
	// eslint-disable-next-line blocks/no-local-design -- a run's attempts are a compact list under its status, smaller than the theme's timeline
	bulletSize: 14,
	// eslint-disable-next-line blocks/no-local-design -- as above
	lineWidth: 2,
	attemptTitle: (_number: number, formattedNumber: string) => `Attempt ${formattedNumber}`,
} satisfies Partial<RunAttemptsProps>;

const noLabels: Record<string, string> = {};

export const RunAttempts = factory<RunAttemptsFactory>((_props) => {
	"use memo";

	const {
		attempts,
		statusNamespace,
		statusLabels = noLabels,
		attemptTitle,
		renderAttempt,
		...others
	} = useProps("RunAttempts", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const colourOf = useStatusColor(statusNamespace, runColors);

	const longest = Math.max(0, ...attempts.map((attempt) => attempt.duration ?? 0));

	return (
		<Timeline active={attempts.length} {...others}>
			{attempts.map((attempt) => (
				<Timeline.Item
					key={attempt.number}
					color={colourOf(attempt.status) ?? "neutral"}
					title={
						<Group gap="xs">
							<Text fw={500}>{attemptTitle(attempt.number, formatNumber(attempt.number, { locale }))}</Text>
							<StatusBadge namespace={statusNamespace} colors={runColors} value={attempt.status}>
								{statusLabels[attempt.status]}
							</StatusBadge>
						</Group>
					}
				>
					{renderAttempt ? (
						renderAttempt(attempt)
					) : (
						<>
							<Text size="detail" c="dimmed">
								{attempt.startedAt != null && <DateText value={attempt.startedAt} format="datetime" />}
								{attempt.startedAt != null && attempt.duration != null && " · "}
								{attempt.duration != null && formatElapsed(attempt.duration, locale)}
							</Text>
							{attempt.duration != null && longest > 0 && (
								<Progress
									value={(attempt.duration / longest) * 100}
									color={colourOf(attempt.status) ?? "neutral"}
									mt="xs"
									aria-hidden
								/>
							)}
							{attempt.error && (
								<Code
									block
									mt="xs"
									mah="var(--blocks-scroll-height)"
									style={{ overflow: "auto", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
								>
									{attempt.error}
								</Code>
							)}
						</>
					)}
				</Timeline.Item>
			))}
		</Timeline>
	);
});

RunAttempts.displayName = "mantine-blocks/RunAttempts";
