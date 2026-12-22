import {
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	factory,
	Group,
	type MantineColorScheme,
	Radio,
	SimpleGrid,
	type StylesApiProps,
	Text,
	useMantineColorScheme,
	useProps,
	useStyles,
} from "@mantine/core";
import { useHydrated } from "mantine-blocks";
import type { ReactNode } from "react";
import { useOptimisticSettings } from "../../shared/optimisticSettings";
import classes from "./AppearanceSettings.module.css";

export interface AppearanceSettingsValue {
	colorScheme: MantineColorScheme;
}

export type AppearanceSettingsStylesNames = "root" | "colorScheme" | "option" | "preview" | "optionLabel";

export interface AppearanceSettingsProps
	extends BoxProps,
		StylesApiProps<AppearanceSettingsFactory>,
		ElementProps<"div", "onChange"> {
	/** Settings to show in place of Mantine's colour scheme, which it then leaves alone */
	value?: AppearanceSettingsValue;
	/** Gets the settings after each change, before Mantine and the provider apply them, such as to keep them on your server. It may be async: the choice stays pending, then shows the error and goes back if it throws. */
	onChange?: (value: AppearanceSettingsValue) => unknown;
	/** @default "Theme" */
	colorSchemeLabel?: string;
	/** @default "Light" */
	lightLabel?: string;
	/** @default "Dark" */
	darkLabel?: string;
	/** Follows the device's setting @default "System" */
	systemLabel?: string;
	/** Shown when `onChange` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type AppearanceSettingsFactory = Factory<{
	props: AppearanceSettingsProps;
	ref: HTMLDivElement;
	stylesNames: AppearanceSettingsStylesNames;
}>;

const defaultProps = {
	colorSchemeLabel: "Theme",
	lightLabel: "Light",
	darkLabel: "Dark",
	systemLabel: "System",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<AppearanceSettingsProps>;

export const AppearanceSettings = factory<AppearanceSettingsFactory>((_props) => {
	"use memo";

	const props = useProps("AppearanceSettings", defaultProps, _props);
	const {
		value,
		onChange,
		colorSchemeLabel,
		lightLabel,
		darkLabel,
		systemLabel,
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

	const { colorScheme, setColorScheme } = useMantineColorScheme();
	const hydrated = useHydrated();
	const { shown, change, failure, saving } = useOptimisticSettings<AppearanceSettingsValue>({
		value,
		applied: { colorScheme: hydrated ? colorScheme : "auto" },
		onChange,
		apply: (_field, settings) => setColorScheme(settings.colorScheme),
		errorMessage,
	});

	const schemes = [
		{ value: "light" as const, label: lightLabel },
		{ value: "dark" as const, label: darkLabel },
		{ value: "auto" as const, label: systemLabel },
	];

	return (
		<Box {...getStyles("root")} {...others}>
			<Radio.Group
				label={colorSchemeLabel}
				value={shown.colorScheme}
				readOnly={saving.pending}
				error={failure("colorScheme")}
				withBlockChildren
				onChange={(scheme) => change("colorScheme", scheme)}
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
		</Box>
	);
});

AppearanceSettings.classes = classes;
AppearanceSettings.displayName = "mantine-saas-kit/AppearanceSettings";
