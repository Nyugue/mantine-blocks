import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Loader,
	Select,
	Stack,
	type StylesApiProps,
	useProps,
	useStyles,
} from "@mantine/core";
import {
	type DateFormat,
	type FormatSettings,
	formatDate,
	TimezoneSelect,
	useFormatSettings,
	useNow,
} from "mantine-blocks";
import type { ReactNode } from "react";
import { useOptimisticSettings } from "../../shared/optimisticSettings";
import { SegmentedField } from "../../shared/SegmentedField";

export type RegionalSettingsValue = Pick<FormatSettings, "locale" | "timeZone" | "dateFormat" | "hourCycle">;

export type RegionalSettingsStylesNames = "root" | "locale" | "timeZone" | "dateFormat" | "hourCycle";

export interface RegionalSettingsProps
	extends BoxProps,
		StylesApiProps<RegionalSettingsFactory>,
		ElementProps<"div", "onChange"> {
	/** The languages the app is translated into, which adds a field to pick one: a code such as `"fr-FR"`, named in its own language, or `{ value, label }` to name it yourself. Without it, dates and numbers follow the browser's language. */
	locales?: (string | { value: string; label: string })[];
	/** Settings to show in place of the provider's format settings, which it then leaves alone, such as a workspace's defaults */
	value?: RegionalSettingsValue;
	/** Gets the settings after each change, before the provider applies them, such as to keep them on your server. It may be async: the field stays pending, then shows the error and goes back if it throws. */
	onChange?: (value: RegionalSettingsValue) => unknown;
	/** @default "Language" */
	localeLabel?: string;
	/** @default "Time zone" */
	timeZoneLabel?: string;
	/** Above the formats, each shown as today's date @default "Date format" */
	dateFormatLabel?: string;
	/** @default "Clock" */
	hourCycleLabel?: string;
	/** @default { h12: "12-hour", h23: "24-hour" } */
	hourCycleLabels?: Record<"h12" | "h23", string>;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type RegionalSettingsFactory = Factory<{
	props: RegionalSettingsProps;
	ref: HTMLDivElement;
	stylesNames: RegionalSettingsStylesNames;
}>;

const defaultProps = {
	localeLabel: "Language",
	timeZoneLabel: "Time zone",
	dateFormatLabel: "Date format",
	hourCycleLabel: "Clock",
	hourCycleLabels: { h12: "12-hour", h23: "24-hour" },
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<RegionalSettingsProps>;

const dateFormats: DateFormat[] = ["long", "medium", "numeric", "iso"];

const runtimeLocale = new Intl.DateTimeFormat().resolvedOptions().locale;

const hourCycleOf = (locale: string | undefined): "h12" | "h23" =>
	new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 ? "h12" : "h23";

// `undefined` for a tag Intl refuses, such as "en_US"
function intlLocale(locale: string | undefined) {
	try {
		return locale === undefined ? undefined : new Intl.Locale(locale);
	} catch {
		return undefined;
	}
}

type LocaleOption = NonNullable<RegionalSettingsProps["locales"]>[number];

const codeOf = (option: LocaleOption) => (typeof option === "string" ? option : option.value);

function nameOf(code: string, languages: (string | undefined)[]) {
	const language = intlLocale(code)?.language;

	if (language === undefined) {
		return code;
	}

	const alone = languages.filter((other) => other === language).length === 1;
	const name = new Intl.DisplayNames(code, { type: "language" }).of(alone ? language : code) ?? code;

	return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
}

function namedLocales(locales: LocaleOption[]) {
	const languages = locales.map((option) => intlLocale(codeOf(option))?.language);

	return locales.map((option) =>
		typeof option === "string" ? { value: option, label: nameOf(option, languages) } : option,
	);
}

function closestLocale(locales: { value: string }[], locale: string) {
	const language = intlLocale(locale)?.language;
	const match =
		locales.find((option) => option.value === locale) ??
		locales.find((option) => language !== undefined && intlLocale(option.value)?.language === language);

	return match ? match.value : null;
}

export const RegionalSettings = factory<RegionalSettingsFactory>((_props) => {
	"use memo";

	const props = useProps("RegionalSettings", defaultProps, _props);
	const {
		locales,
		value,
		onChange,
		localeLabel,
		timeZoneLabel,
		dateFormatLabel,
		hourCycleLabel,
		hourCycleLabels,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<RegionalSettingsFactory>({
		name: "RegionalSettings",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const now = useNow();
	const [formats, setFormats] = useFormatSettings();
	const { shown, change, failure, saving } = useOptimisticSettings<RegionalSettingsValue>({
		value,
		applied: {
			locale: formats.locale,
			timeZone: formats.timeZone,
			dateFormat: formats.dateFormat,
			hourCycle: formats.hourCycle,
		},
		onChange,
		apply: (field, settings) => setFormats((current) => ({ ...current, [field]: settings[field] })),
		errorMessage,
	});

	const options = locales ? namedLocales(locales) : [];
	const saved = intlLocale(shown.locale)?.toString();
	const locale = saved ?? (now === null ? undefined : runtimeLocale);

	const pending = (field: keyof RegionalSettingsValue) =>
		saving.pending && saving.key === field ? <Loader size="1em" /> : undefined;

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				{locales && (
					<Select
						label={localeLabel}
						data={options}
						value={locale ? closestLocale(options, locale) : null}
						allowDeselect={false}
						readOnly={saving.pending}
						rightSection={pending("locale")}
						error={failure("locale")}
						onChange={(locale) => locale && change("locale", locale)}
						{...getStyles("locale")}
					/>
				)}

				<TimezoneSelect
					label={timeZoneLabel}
					value={shown.timeZone ?? null}
					allowDeselect={false}
					readOnly={saving.pending}
					rightSection={pending("timeZone")}
					error={failure("timeZone")}
					onChange={(timeZone) => timeZone && change("timeZone", timeZone)}
					{...getStyles("timeZone")}
				/>

				<Select
					label={dateFormatLabel}
					data={dateFormats.map((format) => ({
						value: format,
						label: formatDate(now, "date", saved, shown.timeZone, { dateFormat: format }),
					}))}
					value={shown.dateFormat ?? "medium"}
					allowDeselect={false}
					readOnly={saving.pending}
					rightSection={pending("dateFormat")}
					error={failure("dateFormat")}
					onChange={(format) => format && change("dateFormat", format)}
					{...getStyles("dateFormat")}
				/>

				<SegmentedField
					label={hourCycleLabel}
					error={failure("hourCycle")}
					data={[
						{ value: "h12" as const, label: hourCycleLabels.h12 },
						{ value: "h23" as const, label: hourCycleLabels.h23 },
					]}
					value={shown.hourCycle ?? (locale ? hourCycleOf(locale) : undefined)}
					readOnly={saving.pending}
					onChange={(cycle) => change("hourCycle", cycle)}
					{...getStyles("hourCycle")}
				/>
			</Stack>
		</Box>
	);
});

RegionalSettings.displayName = "mantine-saas-kit/RegionalSettings";
