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

	const label = clipboard.copied ? copiedLabel : clipboard.error ? failedLabel : copyLabel;

	const button = (
		<ActionIcon
			variant="subtle"
			color={clipboard.copied ? "success" : "gray"}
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
