import {
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Loader,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconAlertCircle, IconCheck } from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { AutosaveState } from "../../hooks/useAutosave";

export type AutosaveStatusStylesNames = "root" | "inner" | "icon" | "label" | "error" | "button";

export interface AutosaveStatusProps extends BoxProps, StylesApiProps<AutosaveStatusFactory>, ElementProps<"div"> {
	/** From `useAutosave`, or any save such as a mutation */
	status: AutosaveState;
	/** Why the save failed, shown after the failed label */
	error?: ReactNode;
	/** Adds a retry button to the failed state */
	onRetry?: () => void;
	/** @default "Saving…" */
	savingLabel?: string;
	/** @default "Saved" */
	savedLabel?: string;
	/** @default "Couldn't save" */
	failedLabel?: string;
	/** @default "Retry" */
	retryLabel?: string;
}

export type AutosaveStatusFactory = Factory<{
	props: AutosaveStatusProps;
	ref: HTMLDivElement;
	stylesNames: AutosaveStatusStylesNames;
}>;

const defaultProps = {
	savingLabel: "Saving…",
	savedLabel: "Saved",
	failedLabel: "Couldn't save",
	retryLabel: "Retry",
} satisfies Partial<AutosaveStatusProps>;

export const AutosaveStatus = factory<AutosaveStatusFactory>((_props) => {
	"use memo";

	const props = useProps("AutosaveStatus", defaultProps, _props);
	const {
		status,
		error,
		onRetry,
		savingLabel,
		savedLabel,
		failedLabel,
		retryLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<AutosaveStatusFactory>({
		name: "AutosaveStatus",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	return (
		<Box role="status" {...getStyles("root")} {...others}>
			{status === "saving" && (
				<Group gap="xs" wrap="nowrap" {...getStyles("inner")}>
					<Loader size="xs" {...getStyles("icon")} />
					<Text size="sm" c="dimmed" {...getStyles("label")}>
						{savingLabel}
					</Text>
				</Group>
			)}

			{status === "saved" && (
				<Group gap="xs" wrap="nowrap" {...getStyles("inner")}>
					<Text span c="success" lh={0} {...getStyles("icon")}>
						<IconCheck size="1em" aria-hidden />
					</Text>
					<Text size="sm" c="dimmed" {...getStyles("label")}>
						{savedLabel}
					</Text>
				</Group>
			)}

			{status === "failed" && (
				<Group gap="xs" {...getStyles("inner")}>
					<Text size="sm" fw={500} c="danger" {...getStyles("label")}>
						<IconAlertCircle
							size="1em"
							aria-hidden
							{...getStyles("icon", { style: { verticalAlign: "-0.125em", marginInlineEnd: 4 } })}
						/>
						{failedLabel}
					</Text>
					{error && (
						<Text size="sm" c="dimmed" {...getStyles("error")}>
							{error}
						</Text>
					)}
					{onRetry && (
						<Button variant="subtle" size="compact-sm" onClick={onRetry} {...getStyles("button")}>
							{retryLabel}
						</Button>
					)}
				</Group>
			)}
		</Box>
	);
});

AutosaveStatus.displayName = "mantine-blocks/AutosaveStatus";
