import {
	ActionIcon,
	type ActionIconProps,
	CheckIcon,
	type ElementProps,
	Tooltip,
	type TooltipProps,
	VisuallyHidden,
} from "@mantine/core";
import { useTimeout } from "@mantine/hooks";
import { IconCopy } from "@tabler/icons-react";
import { useState } from "react";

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
	const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
	const reset = useTimeout(() => setState("idle"), timeout);

	const copy = async () => {
		reset.clear();

		try {
			await navigator.clipboard.writeText(value);
			setState("copied");
			onCopy?.(value);
		} catch {
			setState("failed");
		}

		reset.start();
	};

	const label = { idle: copyLabel, copied: copiedLabel, failed: failedLabel }[state];

	const button = (
		<ActionIcon
			variant="subtle"
			color={state === "copied" ? "success" : "gray"}
			aria-label={label}
			{...others}
			onClick={(event) => {
				onClick?.(event);
				void copy();
			}}
		>
			{state === "copied" ? <CheckIcon size="0.8em" /> : <IconCopy size="1em" />}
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
			<VisuallyHidden role="status">{state === "idle" ? "" : label}</VisuallyHidden>
		</>
	);
}
