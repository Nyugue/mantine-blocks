import { type ElementProps, type Factory, factory, Text, type TextProps, useProps } from "@mantine/core";
import { type DateLike, formatDate, formatExactDate, tabularStyle } from "../../core/format";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface DateTextProps extends Omit<TextProps, "children">, ElementProps<"span", "color" | "children"> {
	value: DateLike | null | undefined;
	/** @default "date" */
	format?: "date" | "datetime" | "time";
	/** Replaces the provider's locale */
	locale?: string;
	/** Replaces the provider's time zone */
	timeZone?: string;
}

export type DateTextFactory = Factory<{
	props: DateTextProps;
	ref: HTMLSpanElement;
}>;

const defaultProps = {
	format: "date",
} satisfies Partial<DateTextProps>;

export const DateText = factory<DateTextFactory>((_props) => {
	"use memo";

	const [settings] = useFormatSettings();

	const { value, format, locale, timeZone, style, ...others } = useProps("DateText", defaultProps, _props);

	return (
		<Text
			component="span"
			inherit={others.size === undefined}
			title={
				format === "date" ? undefined : formatExactDate(value, locale ?? settings.locale, timeZone ?? settings.timeZone)
			}
			style={[tabularStyle, style]}
			{...others}
		>
			{formatDate(value, format, locale ?? settings.locale, timeZone ?? settings.timeZone, settings)}
		</Text>
	);
});

DateText.displayName = "mantine-blocks/DateText";
