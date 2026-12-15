import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Input,
	Loader,
	SegmentedControl,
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
	useAsyncAction,
	useFormatSettings,
	useNow,
} from "mantine-blocks";
import { type ReactNode, useId, useOptimistic } from "react";

export type RegionalSettingsValue = Pick<FormatSettings, "locale" | "timeZone" | "dateFormat" | "hourCycle">;

export type RegionalSettingsStylesNames = "root" | "locale" | "timeZone" | "dateFormat" | "hourCycle";

export interface RegionalSettingsProps
	extends BoxProps,
		StylesApiProps<RegionalSettingsFactory>,
		ElementProps<"div", "onChange"> {
	/** The languages the app is translated into, such as `{ value: "fr-FR", label: "Français" }`, which adds a field to pick one. Without it, dates and numbers follow the browser's language. */
	locales?: { value: string; label: string }[];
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

function closestLocale(locales: { value: string }[], locale: string) {
	const { language } = new Intl.Locale(locale);
	const match =
		locales.find((option) => option.value === locale) ??
		locales.find((option) => new Intl.Locale(option.value).language === language);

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

	const id = useId();
	const now = useNow();
	const [formats, setFormats] = useFormatSettings();
	const saving = useAsyncAction<keyof RegionalSettingsValue>(errorMessage);
	const [shown, setShown] = useOptimistic<RegionalSettingsValue>(
		value ?? {
			locale: formats.locale,
			timeZone: formats.timeZone,
			dateFormat: formats.dateFormat,
			hourCycle: formats.hourCycle,
		},
	);

	const change = <Field extends keyof RegionalSettingsValue>(field: Field, next: RegionalSettingsValue[Field]) => {
		if (next === shown[field]) return;

		const settings = { ...shown, [field]: next };

		saving.run(async () => {
			setShown(settings);
			await onChange?.(settings);
			if (value === undefined) setFormats((current) => ({ ...current, [field]: next }));
		}, field);
	};

	const pending = (field: keyof RegionalSettingsValue) =>
		saving.pending && saving.key === field ? <Loader size="xs" /> : undefined;
	const failure = (field: keyof RegionalSettingsValue) => saving.key === field && saving.failure;

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				{locales && (
					<Select
						label={localeLabel}
						data={locales}
						value={closestLocale(locales, shown.locale ?? runtimeLocale)}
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
						label: formatDate(now, "date", shown.locale, shown.timeZone, { dateFormat: format }),
					}))}
					value={shown.dateFormat ?? "medium"}
					allowDeselect={false}
					readOnly={saving.pending}
					rightSection={pending("dateFormat")}
					error={failure("dateFormat")}
					onChange={(format) => format && change("dateFormat", format)}
					{...getStyles("dateFormat")}
				/>

				<Input.Wrapper
					label={hourCycleLabel}
					labelElement="div"
					labelProps={{ id: `${id}-hourCycle` }}
					withBlockChildren
					error={failure("hourCycle")}
					{...getStyles("hourCycle")}
				>
					<SegmentedControl
						fullWidth
						aria-labelledby={`${id}-hourCycle`}
						data={[
							{ value: "h12" as const, label: hourCycleLabels.h12 },
							{ value: "h23" as const, label: hourCycleLabels.h23 },
						]}
						value={shown.hourCycle ?? hourCycleOf(shown.locale)}
						readOnly={saving.pending}
						onChange={(cycle) => change("hourCycle", cycle)}
					/>
				</Input.Wrapper>
			</Stack>
		</Box>
	);
});

RegionalSettings.displayName = "mantine-saas-kit/RegionalSettings";
