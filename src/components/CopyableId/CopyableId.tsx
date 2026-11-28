import {
	ActionIcon,
	type ActionIconProps,
	Box,
	type BoxProps,
	CheckIcon,
	createVarsResolver,
	type ElementProps,
	type Factory,
	factory,
	getFontSize,
	type MantineSize,
	type StylesApiProps,
	Tooltip,
	type TooltipProps,
	useProps,
	useStyles,
	VisuallyHidden,
} from "@mantine/core";
import { useTimeout } from "@mantine/hooks";
import { useState } from "react";
import classes from "./CopyableId.module.css";

export type CopyableIdStylesNames = "root" | "value" | "button";
export type CopyableIdCssVariables = {
	root: "--copyable-id-fz";
};

export interface CopyableIdProps extends BoxProps, StylesApiProps<CopyableIdFactory>, ElementProps<"div", "onCopy"> {
	/** The identifier to show and copy */
	value: string;
	/** Font size of the value and size of the button @default 'sm' */
	size?: MantineSize;
	/** Accessible name and tooltip of the button @default 'Copy' */
	copyLabel?: string;
	/** Accessible name, tooltip and screen reader announcement once copied @default 'Copied' */
	copiedLabel?: string;
	/** Shown when the browser refuses to copy. The value stays selectable with one click. @default "Couldn't copy" */
	failedLabel?: string;
	/** How long the copied state lasts, in milliseconds @default 2000 */
	timeout?: number;
	/** Called once the value is on the clipboard */
	onCopy?: (value: string) => void;
	/** Shows the button's label in a tooltip @default true */
	withTooltip?: boolean;
	/** Props passed to the copy button, a Mantine ActionIcon */
	buttonProps?: Omit<ActionIconProps, "children"> & ElementProps<"button", "children">;
	/** Props passed to the Tooltip */
	tooltipProps?: Omit<TooltipProps, "label" | "children">;
}

export type CopyableIdFactory = Factory<{
	props: CopyableIdProps;
	ref: HTMLDivElement;
	stylesNames: CopyableIdStylesNames;
	vars: CopyableIdCssVariables;
}>;

const defaultProps = {
	size: "sm",
	copyLabel: "Copy",
	copiedLabel: "Copied",
	failedLabel: "Couldn't copy",
	timeout: 2000,
	withTooltip: true,
} satisfies Partial<CopyableIdProps>;

const varsResolver = createVarsResolver<CopyableIdFactory>((_theme, { size }) => ({
	root: {
		"--copyable-id-fz": getFontSize(size),
	},
}));

function CopyIcon() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="1em"
			height="1em"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M7 9.667a2.667 2.667 0 0 1 2.667-2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1-2.667 2.667h-8.666a2.667 2.667 0 0 1-2.667-2.667z" />
			<path d="M4.012 16.737a2 2 0 0 1-1.012-1.737v-10c0-1.1.9-2 2-2h10c.75 0 1.158.385 1.5 1" />
		</svg>
	);
}

export const CopyableId = factory<CopyableIdFactory>((_props) => {
	const props = useProps("CopyableId", defaultProps, _props);
	const {
		value,
		size,
		copyLabel,
		copiedLabel,
		failedLabel,
		timeout,
		onCopy,
		withTooltip,
		buttonProps,
		tooltipProps,
		onClick,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<CopyableIdFactory>({
		name: "CopyableId",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
		varsResolver,
	});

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
			size={size}
			aria-label={label}
			{...buttonProps}
			{...getStyles("button", { className: buttonProps?.className, style: buttonProps?.style })}
			onClick={(event) => {
				buttonProps?.onClick?.(event);
				void copy();
			}}
		>
			{state === "copied" ? <CheckIcon size="0.8em" /> : <CopyIcon />}
		</ActionIcon>
	);

	return (
		<Box
			{...getStyles("root")}
			{...others}
			onClick={(event) => {
				event.stopPropagation();
				onClick?.(event);
			}}
		>
			<span {...getStyles("value")}>{value}</span>
			{withTooltip ? (
				<Tooltip label={label} withArrow {...tooltipProps}>
					{button}
				</Tooltip>
			) : (
				button
			)}
			<VisuallyHidden role="status">{state === "idle" ? "" : label}</VisuallyHidden>
		</Box>
	);
});

CopyableId.classes = classes;
CopyableId.varsResolver = varsResolver;
CopyableId.displayName = "mantine-blocks/CopyableId";
