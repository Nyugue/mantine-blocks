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
import { type DateLike, formatElapsed } from "../../core/format";
import { useBlocksSettings, useFormatSettings } from "../../theme/BlocksProvider";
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
	/** @default (number) => `Attempt ${number}` */
	attemptLabel?: (number: number) => string;
	/** Draws an attempt under its label and status, in place of the time, the bar and the error */
	renderAttempt?: (attempt: RunAttempt) => ReactNode;
}

export type RunAttemptsFactory = Factory<{
	props: RunAttemptsProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	statusNamespace: "run",
	bulletSize: 14,
	lineWidth: 2,
	attemptLabel: (number: number) => `Attempt ${number}`,
} satisfies Partial<RunAttemptsProps>;

const noLabels: Record<string, string> = {};

export const RunAttempts = factory<RunAttemptsFactory>((_props) => {
	"use memo";

	const {
		attempts,
		statusNamespace,
		statusLabels = noLabels,
		attemptLabel,
		renderAttempt,
		...others
	} = useProps("RunAttempts", defaultProps, _props);

	const [{ locale }] = useFormatSettings();
	const { statuses } = useBlocksSettings();
	const colours = statuses[statusNamespace];
	const colourOf = (status: string) => (typeof colours === "function" ? colours(status) : colours?.[status]);

	const longest = Math.max(0, ...attempts.map((attempt) => attempt.duration ?? 0));

	return (
		<Timeline active={attempts.length} {...others}>
			{attempts.map((attempt) => (
				<Timeline.Item
					key={attempt.number}
					color={colourOf(attempt.status) ?? "neutral"}
					title={
						<Group gap="xs">
							<Text size="sm" fw={500}>
								{attemptLabel(attempt.number)}
							</Text>
							<StatusBadge namespace={statusNamespace} value={attempt.status}>
								{statusLabels[attempt.status]}
							</StatusBadge>
						</Group>
					}
				>
					{renderAttempt ? (
						renderAttempt(attempt)
					) : (
						<>
							<Text size="xs" c="dimmed">
								{attempt.startedAt != null && <DateText value={attempt.startedAt} format="datetime" />}
								{attempt.startedAt != null && attempt.duration != null && " · "}
								{attempt.duration != null && formatElapsed(attempt.duration, locale)}
							</Text>
							{attempt.duration != null && longest > 0 && (
								<Progress
									value={(attempt.duration / longest) * 100}
									color={colourOf(attempt.status) ?? "neutral"}
									size={4}
									mt={6}
									maw={240}
									aria-hidden
								/>
							)}
							{attempt.error && (
								<Code block mt="xs" mah={160} style={{ overflow: "auto" }}>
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
