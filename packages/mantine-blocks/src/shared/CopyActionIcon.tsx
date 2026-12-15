import {
	ActionIcon,
	type ActionIconProps,
	CheckIcon,
	type ElementProps,
	Tooltip,
	type TooltipProps,
	VisuallyHidden,
} from "@mantine/core";
import { useClipboard } from "@mantine/hooks";
import { IconCopy } from "@tabler/icons-react";

export interface CopyProps {
	/** Accessible name and tooltip of the button @default "Copy" */
	copyLabel?: string;
	/** Accessible name, tooltip and screen reader announcement once copied @default "Copied" */
	copiedLabel?: string;
	/** Shown when the browser refuses to copy @default "Couldn't copy" */
	failedLabel?: string;
	/** How long the copied state lasts, in milliseconds @default 2000 */
	timeout?: number;
	/** Called when the copy button is clicked */
	onCopy?: (value: string) => void;
}

export const copyDefaults = {
	copyLabel: "Copy",
	copiedLabel: "Copied",
	failedLabel: "Couldn't copy",
	timeout: 2000,
} satisfies CopyProps;

export interface CopyActionIconProps
	extends Omit<ActionIconProps, "children">,
		ElementProps<"button", "children" | "onCopy" | "color"> {
	value: string;
	copyLabel: string;
	copiedLabel: string;
	failedLabel: string;
	timeout: number;
	onCopy?: (value: string) => void;
	withTooltip?: boolean;
	tooltipProps?: Omit<TooltipProps, "label" | "children">;
}

export function CopyActionIcon({
	value,
	copyLabel,
	copiedLabel,
	failedLabel,
	timeout,
	onCopy,
	withTooltip = true,
	tooltipProps,
	onClick,
	...others
}: CopyActionIconProps) {
	const clipboard = useClipboard({ timeout });

	const restingLabel = clipboard.error ? failedLabel : copyLabel;
	const label = clipboard.copied ? copiedLabel : restingLabel;

	const button = (
		<ActionIcon
			variant="subtle"
			color={clipboard.copied ? "success" : "neutral"}
			aria-label={label}
			{...others}
			onClick={(event) => {
				onClick?.(event);
				clipboard.copy(value);
				onCopy?.(value);
			}}
		>
			{clipboard.copied ? <CheckIcon size="0.8em" /> : <IconCopy size="1em" />}
		</ActionIcon>
	);

	return (
		<>
			{withTooltip ? (
				<Tooltip label={label} withArrow {...tooltipProps}>
					{button}
				</Tooltip>
			) : (
				button
			)}
			<VisuallyHidden role="status">{clipboard.copied || clipboard.error ? label : ""}</VisuallyHidden>
		</>
	);
}
