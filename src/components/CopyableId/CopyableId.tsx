import {
	type ActionIconProps,
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	type MantineSize,
	type StylesApiProps,
	type TooltipProps,
	useProps,
	useStyles,
} from "@mantine/core";
import { CopyActionIcon, type CopyProps, copyDefaults } from "../../shared/CopyActionIcon";
import { TruncatedText } from "../TruncatedText/TruncatedText";
import classes from "./CopyableId.module.css";

export type CopyableIdStylesNames = "root" | "value" | "button";

export interface CopyableIdProps
	extends BoxProps,
		StylesApiProps<CopyableIdFactory>,
		ElementProps<"div", "onCopy">,
		CopyProps {
	/** The identifier to show and copy */
	value: string;
	/** Font size of the value and size of the button @default "sm" */
	size?: MantineSize;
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
}>;

const defaultProps = {
	...copyDefaults,
	size: "sm",
	withTooltip: true,
} satisfies Partial<CopyableIdProps>;

export const CopyableId = factory<CopyableIdFactory>((_props) => {
	"use memo";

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
	});

	return (
		<Box
			{...getStyles("root")}
			{...others}
			onClick={(event) => {
				event.stopPropagation();
				onClick?.(event);
			}}
		>
			<TruncatedText value={value} mode="middle" size={size} {...getStyles("value")} />
			<CopyActionIcon
				size={size}
				{...buttonProps}
				value={value}
				copyLabel={copyLabel}
				copiedLabel={copiedLabel}
				failedLabel={failedLabel}
				timeout={timeout}
				onCopy={onCopy}
				withTooltip={withTooltip}
				tooltipProps={tooltipProps}
				{...getStyles("button", { className: buttonProps?.className, style: buttonProps?.style })}
			/>
		</Box>
	);
});

CopyableId.classes = classes;
CopyableId.displayName = "mantine-blocks/CopyableId";
