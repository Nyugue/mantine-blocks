import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Input,
	type MantineColorScheme,
	Radio,
	SegmentedControl,
	SimpleGrid,
	Stack,
	type StylesApiProps,
	Text,
	useMantineColorScheme,
	useProps,
	useStyles,
} from "@mantine/core";
import { useAsyncAction, useBlocksTheme } from "mantine-blocks";
import { type ReactNode, useId, useOptimistic } from "react";
import classes from "./AppearanceSettings.module.css";

type Density = "compact" | "default" | "comfortable";

export interface AppearanceSettingsValue {
	colorScheme: MantineColorScheme;
	/** The size of controls and the spacing @default "default" */
	density?: Density;
}

export type AppearanceSettingsStylesNames = "root" | "colorScheme" | "option" | "preview" | "optionLabel" | "density";

export interface AppearanceSettingsProps
	extends BoxProps,
		StylesApiProps<AppearanceSettingsFactory>,
		ElementProps<"div", "onChange"> {
	/** Settings to show in place of Mantine's colour scheme and the provider's density, which it then leaves alone */
	value?: AppearanceSettingsValue;
	/** Gets the settings after each change, before Mantine and the provider apply them, such as to keep them on your server. It may be async: the choice stays pending, then shows the error and goes back if it throws. */
	onChange?: (value: AppearanceSettingsValue) => unknown;
	/** Adds a choice of density, the size of controls and the spacing, which the provider's theme applies @default true */
	withDensity?: boolean;
	/** @default "Theme" */
	colorSchemeLabel?: string;
	/** @default "Light" */
	lightLabel?: string;
	/** @default "Dark" */
	darkLabel?: string;
	/** Follows the device's setting @default "System" */
	systemLabel?: string;
	/** @default "Density" */
	densityLabel?: string;
	/** @default { compact: "Compact", default: "Default", comfortable: "Comfortable" } */
	densityLabels?: Record<Density, string>;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type AppearanceSettingsFactory = Factory<{
	props: AppearanceSettingsProps;
	ref: HTMLDivElement;
	stylesNames: AppearanceSettingsStylesNames;
}>;

const defaultProps = {
	withDensity: true,
	colorSchemeLabel: "Theme",
	lightLabel: "Light",
	darkLabel: "Dark",
	systemLabel: "System",
	densityLabel: "Density",
	densityLabels: { compact: "Compact", default: "Default", comfortable: "Comfortable" },
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<AppearanceSettingsProps>;

const densities: Density[] = ["compact", "default", "comfortable"];

export const AppearanceSettings = factory<AppearanceSettingsFactory>((_props) => {
	"use memo";

	const props = useProps("AppearanceSettings", defaultProps, _props);
	const {
		value,
		onChange,
		withDensity,
		colorSchemeLabel,
		lightLabel,
		darkLabel,
		systemLabel,
		densityLabel,
		densityLabels,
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

	const getStyles = useStyles<AppearanceSettingsFactory>({
		name: "AppearanceSettings",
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

	const id = useId();
	const { colorScheme, setColorScheme } = useMantineColorScheme();
	const [theme, setTheme] = useBlocksTheme();
	const saving = useAsyncAction<keyof AppearanceSettingsValue>(errorMessage);
	const [shown, setShown] = useOptimistic<AppearanceSettingsValue>(
		value ?? { colorScheme, density: theme.density ?? "default" },
	);

	const change = (field: keyof AppearanceSettingsValue, settings: AppearanceSettingsValue) => {
		if (settings[field] === shown[field]) return;

		saving.run(async () => {
			setShown(settings);
			await onChange?.(settings);
			if (value !== undefined) return;
			if (field === "colorScheme") setColorScheme(settings.colorScheme);
			else setTheme((current) => ({ ...current, density: settings.density }));
		}, field);
	};

	const failure = (field: keyof AppearanceSettingsValue) => saving.key === field && saving.failure;

	const schemes = [
		{ value: "light" as const, label: lightLabel },
		{ value: "dark" as const, label: darkLabel },
		{ value: "auto" as const, label: systemLabel },
	];

	return (
		<Box {...getStyles("root")} {...others}>
			<Stack gap="md">
				<Radio.Group
					label={colorSchemeLabel}
					value={shown.colorScheme}
					readOnly={saving.pending}
					error={failure("colorScheme")}
					withBlockChildren
					onChange={(scheme) => change("colorScheme", { ...shown, colorScheme: scheme })}
					{...getStyles("colorScheme")}
				>
					<SimpleGrid cols={3} spacing="sm">
						{schemes.map((scheme) => (
							<Radio.Card key={scheme.value} value={scheme.value} p="xs" {...getStyles("option")}>
								<Box mod={{ scheme: scheme.value }} {...getStyles("preview")} />
								<Group gap="xs" wrap="nowrap" mt="xs" {...getStyles("optionLabel")}>
									<Radio.Indicator size="xs" />
									<Text size="sm">{scheme.label}</Text>
								</Group>
							</Radio.Card>
						))}
					</SimpleGrid>
				</Radio.Group>

				{withDensity && (
					<Input.Wrapper
						label={densityLabel}
						labelElement="div"
						labelProps={{ id: `${id}-density` }}
						withBlockChildren
						error={failure("density")}
						{...getStyles("density")}
					>
						<SegmentedControl
							fullWidth
							aria-labelledby={`${id}-density`}
							data={densities.map((density) => ({ value: density, label: densityLabels[density] }))}
							value={shown.density ?? "default"}
							readOnly={saving.pending}
							onChange={(density) => change("density", { ...shown, density })}
						/>
					</Input.Wrapper>
				)}
			</Stack>
		</Box>
	);
});

AppearanceSettings.classes = classes;
AppearanceSettings.displayName = "mantine-saas-kit/AppearanceSettings";
