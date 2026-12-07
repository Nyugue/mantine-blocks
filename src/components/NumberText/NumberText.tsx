import { type ElementProps, type Factory, factory, Text, type TextProps, useProps } from "@mantine/core";
import { formatNumber, tabularStyle } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface NumberTextProps extends Omit<TextProps, "children">, ElementProps<"span", "color" | "children"> {
	value: number | null | undefined;
	/** 1.2M instead of 1,234,567 */
	compact?: boolean;
	/** Fixed number of fraction digits */
	decimals?: number;
	/** Replaces the provider's locale */
	locale?: string;
}

export type NumberTextFactory = Factory<{
	props: NumberTextProps;
	ref: HTMLSpanElement;
}>;

export const NumberText = factory<NumberTextFactory>((_props) => {
	"use memo";

	const [settings] = useFormatSettings();

	const { value, compact, decimals, locale, style, ...others } = useProps("NumberText", null, _props);

	return (
		<Text component="span" inherit={others.size === undefined} style={[tabularStyle, style]} {...others}>
			{formatNumber(value, { compact, decimals, locale: locale ?? settings.locale })}
		</Text>
	);
});

NumberText.displayName = "mantine-blocks/NumberText";
