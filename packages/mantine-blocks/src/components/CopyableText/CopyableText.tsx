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
import classes from "./CopyableText.module.css";

export type CopyableTextStylesNames = "root" | "value" | "button";

export interface CopyableTextProps
	extends BoxProps,
		StylesApiProps<CopyableTextFactory>,
		ElementProps<"div", "onCopy">,
		CopyProps {
	/** The text to show and copy, cut in the middle when it doesn't fit. A dash and no button without one. */
	value: string | number | null | undefined;
	/** Font size of the value and size of the button @default "sm" */
	size?: MantineSize;
	/** Shows the value in the monospace font, such as for an identifier @default false */
	monospace?: boolean;
	/** Shows the button's label in a tooltip @default true */
	withTooltip?: boolean;
	/** Props passed to the copy button, a Mantine ActionIcon */
	copyButtonProps?: Omit<ActionIconProps, "children"> & ElementProps<"button", "children">;
	/** Props passed to the Tooltip */
	tooltipProps?: Omit<TooltipProps, "label" | "children">;
}

export type CopyableTextFactory = Factory<{
	props: CopyableTextProps;
	ref: HTMLDivElement;
	stylesNames: CopyableTextStylesNames;
}>;

const defaultProps = {
	...copyDefaults,
	size: "sm",
	monospace: false,
	withTooltip: true,
} satisfies Partial<CopyableTextProps>;

export const CopyableText = factory<CopyableTextFactory>((_props) => {
	"use memo";

	const props = useProps("CopyableText", defaultProps, _props);
	const {
		value: given,
		size,
		monospace,
		copyLabel,
		copiedLabel,
		failedLabel,
		timeout,
		onCopy,
		withTooltip,
		copyButtonProps,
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

	const value = given == null || given === "" ? undefined : String(given);

	const getStyles = useStyles<CopyableTextFactory>({
		name: "CopyableText",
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
			<TruncatedText value={value} mode="middle" size={size} monospace={monospace} {...getStyles("value")} />
			{value !== undefined && (
				<CopyActionIcon
					size={size}
					{...copyButtonProps}
					value={value}
					copyLabel={copyLabel}
					copiedLabel={copiedLabel}
					failedLabel={failedLabel}
					timeout={timeout}
					onCopy={onCopy}
					withTooltip={withTooltip}
					tooltipProps={tooltipProps}
					{...getStyles("button", { className: copyButtonProps?.className, style: copyButtonProps?.style })}
				/>
			)}
		</Box>
	);
});

CopyableText.classes = classes;
CopyableText.displayName = "mantine-blocks/CopyableText";
