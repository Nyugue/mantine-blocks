import { type ElementProps, type Factory, factory, Text, type TextProps, Tooltip, useProps } from "@mantine/core";
import { type DateLike, emptyValue, formatDate, formatRelative, tabularStyle } from "../../core/format";
import { useNow } from "../../hooks/useNow";
import { useFormatSettings } from "../../theme/BlocksProvider";

export interface RelativeTimeProps extends Omit<TextProps, "children">, ElementProps<"time", "color" | "children"> {
	value: DateLike | null | undefined;
	/** Dates further away show as a date @default 7 */
	absoluteAfterDays?: number;
	/** "Yesterday" instead of "yesterday", to start a sentence */
	capitalize?: boolean;
	/** How its units read, as Intl writes them: "5 hours ago", "5 hr. ago" or "5h ago" @default "long" */
	unitDisplay?: Intl.RelativeTimeFormatStyle;
	/** Replaces the provider's locale */
	locale?: string;
	/** Replaces the provider's time zone */
	timeZone?: string;
}

export type RelativeTimeFactory = Factory<{
	props: RelativeTimeProps;
	ref: HTMLTimeElement;
}>;

const defaultProps = {
	absoluteAfterDays: 7,
} satisfies Partial<RelativeTimeProps>;

export const RelativeTime = factory<RelativeTimeFactory>((_props) => {
	"use memo";

	const { value, absoluteAfterDays, capitalize, unitDisplay, locale, timeZone, style, ...others } = useProps(
		"RelativeTime",
		defaultProps,
		_props,
	);

	const [settings] = useFormatSettings();

	const resolvedLocale = locale ?? settings.locale;
	const resolvedZone = timeZone ?? settings.timeZone;

	const now = useNow(60_000);

	const date = value == null || value === "" ? undefined : new Date(value);

	if (!date || Number.isNaN(date.getTime())) {
		return (
			<Text component="time" inherit style={style} {...others}>
				{emptyValue}
			</Text>
		);
	}

	const absolute =
		settings.dateFormat === "numeric" || settings.dateFormat === "iso"
			? formatDate(date, "date", resolvedLocale, resolvedZone, settings)
			: new Intl.DateTimeFormat(resolvedLocale, {
					month: settings.dateFormat === "long" ? "long" : "short",
					day: "numeric",
					...((now === null || new Date(now).getFullYear() !== date.getFullYear()) && { year: "numeric" }),
					timeZone: resolvedZone,
				}).format(date);

	const label =
		now !== null && Math.abs(now - date.getTime()) <= absoluteAfterDays * 86_400_000
			? formatRelative(date, now, resolvedLocale, unitDisplay)
			: absolute;

	return (
		<Tooltip label={formatDate(date, "datetime", resolvedLocale, resolvedZone, settings)} withArrow>
			<Text
				component="time"
				dateTime={date.toISOString()}
				inherit={others.size === undefined}
				style={[tabularStyle, style]}
				suppressHydrationWarning
				{...others}
			>
				{capitalize ? label.charAt(0).toLocaleUpperCase(resolvedLocale) + label.slice(1) : label}
			</Text>
		</Tooltip>
	);
});

RelativeTime.displayName = "mantine-blocks/RelativeTime";
