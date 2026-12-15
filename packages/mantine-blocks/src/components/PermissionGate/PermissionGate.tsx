import { Tooltip, type TooltipProps, VisuallyHidden } from "@mantine/core";
import { cloneElement, type MouseEvent, type ReactElement, type ReactNode, useId } from "react";

export interface PermissionGateProps {
	/** The action, usually a button */
	children: ReactElement<{ "aria-describedby"?: string; onClick?: (event: MouseEvent) => void }>;
	/** Hides the action when false, for actions the user can never take @default true */
	allowed?: boolean;
	/** Disables the action and shows why, in a tooltip and to screen readers */
	disabledReason?: ReactNode;
	/** Props passed to the Tooltip */
	tooltipProps?: Omit<TooltipProps, "label" | "children">;
	/** Runs after the action's own `onClick` unless it's disabled, so the gate can sit on the trigger of a block such as `ConfirmAction` */
	onClick?: (event: MouseEvent) => void;
}

export function PermissionGate({
	children,
	allowed = true,
	disabledReason,
	tooltipProps,
	onClick,
}: PermissionGateProps) {
	const id = useId();

	if (!allowed) {
		return null;
	}

	if (!disabledReason) {
		return onClick
			? cloneElement(children, {
					onClick: (event: MouseEvent) => {
						children.props.onClick?.(event);
						onClick(event);
					},
				})
			: children;
	}

	return (
		<>
			<Tooltip label={disabledReason} events={{ hover: true, focus: true, touch: true }} {...tooltipProps}>
				{cloneElement(children, {
					"data-disabled": true,
					"aria-disabled": true,
					"aria-describedby": [children.props["aria-describedby"], id].filter(Boolean).join(" "),
					onClick: (event: MouseEvent) => event.preventDefault(),
				} as object)}
			</Tooltip>
			<VisuallyHidden id={id}>{disabledReason}</VisuallyHidden>
		</>
	);
}
