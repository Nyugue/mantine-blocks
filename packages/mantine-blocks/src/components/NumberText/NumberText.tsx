import { type ElementProps, type Factory, factory, Text, type TextProps, useProps } from "@mantine/core";
import { type CountForms, formatNumber, tabularStyle } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface NumberTextProps extends Omit<TextProps, "children">, ElementProps<"span", "color" | "children"> {
	value: number | null | undefined;
	/** 1.2M instead of 1,234,567 */
	compact?: boolean;
	/** Fixed number of fraction digits */
	decimals?: number;
	/** The noun after the number, in the plural form the locale picks: `{ one: "issue", other: "issues" }` reads "141 issues" */
	forms?: CountForms;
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

	const {
		value,
		compact,
		decimals,
		forms,
		locale: localeProp,
		style,
		...others
	} = useProps("NumberText", null, _props);
	const locale = localeProp ?? settings.locale;
	const number = formatNumber(value, { compact, decimals, locale });
	const noun =
		forms &&
		typeof value === "number" &&
		Number.isFinite(value) &&
		(forms[new Intl.PluralRules(locale).select(value)] ?? forms.other);

	return (
		<Text component="span" inherit={others.size === undefined} style={[tabularStyle, style]} {...others}>
			{noun ? `${number} ${noun}` : number}
		</Text>
	);
});

NumberText.displayName = "mantine-blocks/NumberText";
