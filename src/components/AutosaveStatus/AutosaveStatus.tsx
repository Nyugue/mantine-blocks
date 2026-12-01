import {
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Loader,
	Text,
	useProps,
} from "@mantine/core";
import { IconAlertCircle, IconCheck } from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { AutosaveState } from "../../hooks/useAutosave";

export interface AutosaveStatusProps extends BoxProps, ElementProps<"div"> {
	/** From `useAutosave`, or any save such as a mutation */
	status: AutosaveState;
	/** Why the save failed, shown after the failed label */
	error?: ReactNode;
	/** Adds a retry button to the failed state */
	onRetry?: () => void;
	/** @default "Saving…" */
	savingLabel?: ReactNode;
	/** @default "Saved" */
	savedLabel?: ReactNode;
	/** @default "Couldn't save" */
	failedLabel?: ReactNode;
	/** @default "Retry" */
	retryLabel?: ReactNode;
}

export type AutosaveStatusFactory = Factory<{
	props: AutosaveStatusProps;
	ref: HTMLDivElement;
}>;

const defaultProps = {
	savingLabel: "Saving…",
	savedLabel: "Saved",
	failedLabel: "Couldn't save",
	retryLabel: "Retry",
} satisfies Partial<AutosaveStatusProps>;

export const AutosaveStatus = factory<AutosaveStatusFactory>((_props) => {
	"use memo";

	const { status, error, onRetry, savingLabel, savedLabel, failedLabel, retryLabel, ...others } = useProps(
		"AutosaveStatus",
		defaultProps,
		_props,
	);

	return (
		<Box role="status" {...others}>
			{status === "saving" && (
				<Group gap="xs" wrap="nowrap">
					<Loader size="xs" />
					<Text size="sm" c="dimmed">
						{savingLabel}
					</Text>
				</Group>
			)}

			{status === "saved" && (
				<Group gap="xs" wrap="nowrap">
					<Text span c="success" lh={0}>
						<IconCheck size="1em" aria-hidden />
					</Text>
					<Text size="sm" c="dimmed">
						{savedLabel}
					</Text>
				</Group>
			)}

			{status === "failed" && (
				<Group gap="xs">
					<Text size="sm" fw={500} c="danger">
						<IconAlertCircle size="1em" aria-hidden style={{ verticalAlign: "-0.125em", marginInlineEnd: 4 }} />
						{failedLabel}
					</Text>
					{error && (
						<Text size="sm" c="dimmed">
							{error}
						</Text>
					)}
					{onRetry && (
						<Button variant="subtle" size="compact-sm" onClick={onRetry}>
							{retryLabel}
						</Button>
					)}
				</Group>
			)}
		</Box>
	);
});

AutosaveStatus.displayName = "mantine-blocks/AutosaveStatus";
