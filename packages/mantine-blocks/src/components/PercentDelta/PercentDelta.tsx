import { type ElementProps, type Factory, factory, Text, type TextProps, useProps } from "@mantine/core";
import { IconArrowDownRight, IconArrowUpRight } from "@tabler/icons-react";
import { formatPercent, tabularStyle } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface PercentDeltaProps extends Omit<TextProps, "children">, ElementProps<"span", "color" | "children"> {
	/** The change as a fraction, 0.042 for 4.2% */
	value: number | null | undefined;
	/** Which direction is good news, in the success tone @default "up" */
	goodWhen?: "up" | "down";
	/** A smaller change, up or down, reads as none: 0.005 for half a percent @default 0 */
	threshold?: number;
	/** Fixed number of fraction digits */
	decimals?: number;
	/** Replaces the provider's locale */
	locale?: string;
}

export type PercentDeltaFactory = Factory<{
	props: PercentDeltaProps;
	ref: HTMLSpanElement;
}>;

const defaultProps = {
	goodWhen: "up",
	threshold: 0,
} satisfies Partial<PercentDeltaProps>;

export const PercentDelta = factory<PercentDeltaFactory>((_props) => {
	"use memo";

	const { value, goodWhen, threshold, decimals, locale, style, ...others } = useProps(
		"PercentDelta",
		defaultProps,
		_props,
	);

	const [settings] = useFormatSettings();

	const moved = value != null && Number.isFinite(value) && value !== 0 && Math.abs(value) >= threshold;
	const Arrow = moved && value > 0 ? IconArrowUpRight : IconArrowDownRight;

	const color = () => {
		if (!moved) {
			return "dimmed";
		}

		return value > 0 === (goodWhen === "up") ? "success" : "danger";
	};

	return (
		<Text
			component="span"
			inherit={others.size === undefined}
			c={color()}
			style={[tabularStyle, { whiteSpace: "nowrap" }, style]}
			{...others}
		>
			{moved && <Arrow size="1em" aria-hidden style={{ verticalAlign: "-0.125em", marginInlineEnd: 2 }} />}
			{formatPercent(value, { decimals, locale: locale ?? settings.locale, signed: true })}
		</Text>
	);
});

PercentDelta.displayName = "mantine-blocks/PercentDelta";
