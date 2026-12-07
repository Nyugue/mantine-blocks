import { type ElementProps, type Factory, factory, Text, type TextProps, useProps } from "@mantine/core";
import { formatMoney, type MoneyFormatOptions, tabularStyle } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface MoneyTextProps
	extends Omit<TextProps, "children">,
		ElementProps<"span", "color" | "children">,
		MoneyFormatOptions {
	/** In the currency's minor unit, cents for USD */
	amount: number | null | undefined;
	/** ISO 4217 code. Replaces the provider's currency. */
	currency?: string;
	/** Replaces the provider's locale */
	locale?: string;
}

export type MoneyTextFactory = Factory<{
	props: MoneyTextProps;
	ref: HTMLSpanElement;
}>;

export const MoneyText = factory<MoneyTextFactory>((_props) => {
	"use memo";

	const [settings] = useFormatSettings();

	const { amount, currency, locale, compact, wholeUnits, decimals, style, ...others } = useProps(
		"MoneyText",
		null,
		_props,
	);

	return (
		<Text component="span" inherit={others.size === undefined} style={[tabularStyle, style]} {...others}>
			{formatMoney(amount, currency ?? settings.currency, locale ?? settings.locale, {
				compact,
				wholeUnits,
				decimals,
			})}
		</Text>
	);
});

MoneyText.displayName = "mantine-blocks/MoneyText";
