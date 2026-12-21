import {
	ActionIcon,
	Anchor,
	AppShell,
	Badge,
	Button,
	Card,
	Checkbox,
	CloseButton,
	type CSSVariablesResolver,
	colorsTuple,
	DEFAULT_THEME,
	Drawer,
	defaultVariantColorsResolver,
	type MantineRadius,
	type MantineThemeOverride,
	Menu,
	Modal,
	mergeThemeOverrides,
	NavLink,
	NumberInput,
	Pill,
	PillsInputField,
	Radio,
	rem,
	Table,
	Tabs,
	Typography,
	type VariantColorsResolver,
	virtualColor,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import chroma from "chroma-js";
import { tabularStyle } from "../core/format";
import appShellClasses from "./AppShell.module.css";
import buttonClasses from "./Button.module.css";
import closeButtonClasses from "./CloseButton.module.css";
import iconSections from "./IconSections.module.css";
import menuClasses from "./Menu.module.css";
import notificationsClasses from "./Notifications.module.css";
import pillsClasses from "./Pills.module.css";
import tabsClasses from "./Tabs.module.css";
import "./print.css";
import typographyClasses from "./Typography.module.css";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";

export type SchemeColor = string | { light: string; dark: string };

const defaultHues = {
	red: "#dc2626",
	orange: "#c2410c",
	amber: "#b45309",
	yellow: "#a16207",
	lime: "#4d7c0f",
	green: "#15803d",
	emerald: "#047857",
	teal: "#0f766e",
	cyan: "#0e7490",
	sky: "#0369a1",
	blue: "#1d4ed8",
	indigo: "#4338ca",
	violet: "#6d28d9",
	grape: "#7e22ce",
	fuchsia: "#a21caf",
	pink: "#be185d",
	rose: "#be123c",
	slate: "#334155",
	gray: "#374151",
	zinc: "#3f3f46",
	stone: "#44403c",
};

/** A colour of the theme's, or of the app's `hues` */
type Hue<H = object> = keyof typeof defaultHues | (keyof H & string);

export interface ThemeOptions<H extends Record<string, string> = Record<never, string>> {
	/** Colours added to the theme's, such as `{ brand: "#6d28d9" }`, or replacing one by its name, each turned into a 10-shade palette */
	hues?: H;
	/** @default "blue" */
	primaryColor?: NoInfer<Hue<H>>;
	/** Tints the gray and dark palettes with its hue, never more strongly than a slate gray @default "gray" */
	neutralColor?: NoInfer<Hue<H>>;
	/** Colour of links */
	accentColor?: NoInfer<Hue<H>>;
	pageBackground?: SchemeColor;
	borderColor?: SchemeColor;
	/** Also sizes icon buttons to the inputs' height @default "default" */
	density?: "compact" | "default" | "comfortable";
	cornerRadius?: MantineRadius;
	buttonShadow?: string;
	cardShadow?: string;
	/** Theme colour of each tone @default { neutral: "gray", info: "blue", success: "green", warning: "orange", danger: "red" } */
	tones?: Partial<Record<Tone, NoInfer<Hue<H>>>>;
}

const filledShade = 7;

const { blue, gray, dark } = DEFAULT_THEME.colors;

const lightness = (color: string) => chroma(color).get("oklch.l");

const withLightnessOf = (color: string, reference: string) => chroma(color).set("oklch.l", lightness(reference)).hex();

const positions = blue.map((color, index) =>
	index <= filledShade
		? (lightness(blue[0]) - lightness(color)) / (lightness(blue[0]) - lightness(blue[filledShade]))
		: (lightness(blue[filledShade]) - lightness(color)) / (lightness(blue[filledShade]) - lightness(blue[9])),
);

function palette(color: string) {
	const [l, c, h] = chroma(color).oklch();
	const hue = Number.isNaN(h) ? 0 : h;

	const lighter = chroma.scale([chroma.oklch(0.97, c * 0.15, hue), color]).mode("oklch");
	const darker = chroma.scale([color, chroma.oklch(Math.min(l * 0.65, 0.42), c * 0.75, hue)]).mode("oklch");

	return colorsTuple(positions.map((position, index) => (index <= filledShade ? lighter : darker)(position).hex()));
}

const maxNeutralChroma = 0.04;

const grayChroma = Math.max(...gray.map((shade) => chroma(shade).get("oklch.c")));

function neutrals(color: string) {
	const [, c, h] = chroma(color).oklch();
	const hue = Number.isNaN(h) ? 0 : h;
	const strength = Math.min(c, maxNeutralChroma);

	const tinted = (shades: readonly string[], chromaOf: (shade: string) => number) =>
		colorsTuple(shades.map((shade) => chroma.oklch(lightness(shade), chromaOf(shade), hue).hex()));

	return {
		gray: tinted(gray, (shade) => (chroma(shade).get("oklch.c") / grayChroma) * strength),
		dark: tinted(dark, () => strength),
	};
}

const defaultTones: Record<Tone, Hue> = {
	neutral: "gray",
	info: "blue",
	success: "green",
	warning: "orange",
	danger: "red",
};

const sized = (size: string, components: string[]) =>
	Object.fromEntries(components.map((name) => [name, { defaultProps: { size } }]));

const controls = [
	"Input",
	"Combobox",
	"Button",
	"SegmentedControl",
	"Checkbox",
	"CheckboxGroup",
	"CheckboxIndicator",
	"Radio",
	"RadioGroup",
	"RadioIndicator",
	"Switch",
	"SwitchGroup",
	"Chip",
	"Pill",
];

const compactCodeControls = { styles: { controls: { top: "calc(var(--mantine-spacing-xs) - 3px)" } } };

const densities: Record<NonNullable<ThemeOptions["density"]>, MantineThemeOverride> = {
	compact: {
		spacing: { xs: rem(4), sm: rem(8), md: rem(12), lg: rem(16), xl: rem(24) },
		components: {
			...sized("xs", [...controls, "Kbd"]),
			...sized("sm", ["Pagination", "Toggle", "Slider", "RangeSlider", "Rating", "Stepper", "Badge"]),
			ActionIcon: ActionIcon.extend({ defaultProps: { size: "input-xs" } }),
			CodeHighlight: compactCodeControls,
			CodeHighlightTabs: compactCodeControls,
		},
	},
	default: {
		components: { ActionIcon: ActionIcon.extend({ defaultProps: { size: "input-sm" } }) },
	},
	comfortable: {
		components: {
			...sized("md", controls),
			...sized("lg", ["CloseButton", "Pagination", "Toggle", "Slider", "RangeSlider", "Rating"]),
			ActionIcon: ActionIcon.extend({ defaultProps: { size: "input-md" } }),
			Card: Card.extend({ defaultProps: { padding: "lg" } }),
			Table: Table.extend({ defaultProps: { verticalSpacing: "sm" } }),
		},
	},
};

const dayPickers = [
	"Calendar",
	"DatePicker",
	"DateInput",
	"DatePickerInput",
	"DateTimePicker",
	"InlineDateTimePicker",
	"MaskedDateInput",
	"WeekPicker",
	"WeekPickerInput",
];

const dayPicker = {
	defaultProps: {
		withCellSpacing: false,
		ariaLabels: {
			previousMonth: "Previous month",
			nextMonth: "Next month",
			previousYear: "Previous year",
			nextYear: "Next year",
			previousDecade: "Previous decade",
			nextDecade: "Next decade",
		},
	},
	styles: (
		_theme: unknown,
		props: { weekend?: boolean; selected?: boolean; inRange?: boolean; outside?: boolean },
	) => ({
		day:
			props.weekend && !props.selected && !props.outside
				? { color: props.inRange ? "var(--mantine-color-text)" : "var(--mantine-color-dimmed)" }
				: {},
	}),
};

const dialogTitle = {
	fontSize: "var(--mantine-h4-font-size)",
	fontWeight: "var(--mantine-h4-font-weight)",
	lineHeight: "var(--mantine-h4-line-height)",
};

function bothSchemes(color: SchemeColor, darkReference: string) {
	return typeof color === "string" ? { light: color, dark: withLightnessOf(color, darkReference) } : color;
}

const variantColorResolver: VariantColorsResolver = (input) => {
	const colors = defaultVariantColorsResolver(input);
	const toned = input.color !== input.theme.primaryColor && input.color !== "neutral";

	if (input.variant === "default" && toned) {
		return { ...colors, color: defaultVariantColorsResolver({ ...input, variant: "subtle" }).color };
	}

	if (input.variant === "subtle" || input.variant === "transparent") {
		return {
			...colors,
			background: "transparent",
			hover: "transparent",
			color: toned ? colors.color : "var(--mantine-color-dimmed)",
			hoverColor: toned
				? `color-mix(in srgb, ${colors.color} 75%, var(--mantine-color-bright))`
				: "var(--mantine-color-text)",
		};
	}

	return colors;
};

export function createTheme<H extends Record<string, string> = Record<never, string>>(
	{
		hues: appHues = {} as H,
		primaryColor = "blue",
		neutralColor = "gray",
		accentColor,
		pageBackground,
		borderColor,
		density = "default",
		cornerRadius,
		buttonShadow,
		cardShadow,
		tones,
	}: ThemeOptions<H> = {},
	override: MantineThemeOverride = {},
): MantineThemeOverride {
	const hues = { ...defaultHues, ...appHues };
	const page = pageBackground && bothSchemes(pageBackground, dark[8]);

	return mergeThemeOverrides(
		{
			respectReducedMotion: true,
			primaryColor: "primary",
			primaryShade: filledShade,
			...(cornerRadius !== undefined && { defaultRadius: cornerRadius }),
			luminanceThreshold: 0.179,
			variantColorResolver,
			colors: {
				...Object.fromEntries(Object.entries(hues).map(([name, hue]) => [name, palette(hue)])),
				primary: palette(hues[primaryColor]),
				...neutrals(hues[neutralColor]),
				accent: palette(hues[accentColor ?? primaryColor]),
				...Object.fromEntries(
					Object.entries({ ...defaultTones, ...tones }).map(([name, color]) => [
						name,
						virtualColor({ name, light: color, dark: color }),
					]),
				),
			},
			components: {
				Badge: Badge.extend({
					defaultProps: { tt: "none", fw: 500 },
					styles: { root: { letterSpacing: 0 } },
					vars: (_theme, { size }) => ({
						root: {
							"--badge-fz":
								size === undefined || size === "xs" || size === "sm" || size === "md"
									? "var(--mantine-font-size-xs)"
									: undefined,
						},
					}),
				}),
				AppShell: AppShell.extend({ classNames: appShellClasses }),
				// The view's main action says `variant="filled"`; every other button is quiet
				Button: Button.extend({
					defaultProps: { variant: "default" },
					classNames: { root: `${buttonClasses.root} ${buttonClasses.raised}`, section: iconSections.section },
					...(buttonShadow && { styles: { root: { boxShadow: buttonShadow } } }),
				}),
				Menu: Menu.extend({ classNames: { item: menuClasses.item, itemSection: iconSections.section } }),
				Pill: Pill.extend({ classNames: { remove: pillsClasses.remove } }),
				PillsInputField: PillsInputField.extend({ classNames: { field: pillsClasses.field } }),
				Tabs: Tabs.extend({ classNames: { ...tabsClasses, tabSection: iconSections.section } }),
				NavLink: NavLink.extend({ classNames: { section: iconSections.section } }),
				Spotlight: { classNames: { actionSection: iconSections.section } },
				Modal: Modal.extend({ styles: { title: dialogTitle } }),
				Drawer: Drawer.extend({ styles: { title: dialogTitle } }),
				Typography: Typography.extend({ classNames: typographyClasses }),
				Notifications: Notifications.extend({
					classNames: notificationsClasses,
					defaultProps: { presentation: "snackbar", limit: 3, autoClose: 5000 },
				}),
				CheckboxCard: Checkbox.Card.extend({ defaultProps: { p: "md" } }),
				RadioCard: Radio.Card.extend({ defaultProps: { p: "md" } }),
				ActionIcon: ActionIcon.extend({
					classNames: { root: buttonClasses.raised, icon: iconSections.actionIcon },
					defaultProps: { variant: "subtle", color: "neutral" },
				}),
				CloseButton: CloseButton.extend({ defaultProps: { variant: "transparent" }, classNames: closeButtonClasses }),
				InputClearButton: { defaultProps: { "aria-label": "Clear" } },
				CodeHighlightControl: { defaultProps: { size: "md" } },
				JsonViewer: {
					styles: {
						root: { "--jv-key": "light-dark(#116329, #f0787d)", "--jv-number": "light-dark(#0550ae, #7ba3cc)" },
					},
				},
				TableScrollContainer: Table.ScrollContainer.extend({
					defaultProps: { scrollAreaProps: { viewportProps: { tabIndex: 0 } } },
				}),
				NumberInput: NumberInput.extend({ styles: { input: tabularStyle } }),
				...Object.fromEntries(dayPickers.map((name) => [name, dayPicker])),
				...(accentColor && { Anchor: Anchor.extend({ defaultProps: { c: "accent" } }) }),
				...(cardShadow && { Card: Card.extend({ defaultProps: { shadow: cardShadow } }) }),
			},
			...(page && { surfaces: { light: { page: page.light }, dark: { page: page.dark } } }),
			other: {
				...(borderColor && { borderColor: bothSchemes(borderColor, dark[5]) }),
			},
		},
		densities[density],
		override,
	);
}

const readableText = {
	"--mantine-color-placeholder": "var(--mantine-color-dimmed)",
	"--mantine-color-dimmed": "color-mix(in srgb, var(--mantine-color-gray-6), var(--mantine-color-gray-7))",
	"--mantine-color-anchor": "var(--mantine-color-primary-8)",
	"--mantine-color-accent-text": "var(--mantine-color-accent-8)",
	...Object.fromEntries(
		["info", "success", "warning", "danger"].map((tone) => [
			`--mantine-color-${tone}-text`,
			`var(--mantine-color-${tone}-9)`,
		]),
	),
};

const selectedRow = "color-mix(in srgb, var(--mantine-primary-color-light), var(--mantine-color-body))";

export const cssVariablesResolver: CSSVariablesResolver = ({ other }) => {
	const variables = (scheme: "light" | "dark") =>
		other.borderColor && {
			"--mantine-color-border": other.borderColor[scheme],
			"--mantine-color-border-input": other.borderColor[scheme],
			"--mantine-color-default-border": other.borderColor[scheme],
		};

	return {
		variables: {
			"--mantine-datatable-border-color-light": "var(--mantine-color-border)",
			"--mantine-datatable-border-color-dark": "var(--mantine-color-border)",
			"--mantine-datatable-selection-color-light": selectedRow,
			"--mantine-datatable-selection-color-dark": selectedRow,
		},
		light: { ...readableText, ...variables("light") },
		dark: {
			"--mantine-color-placeholder": "var(--mantine-color-dimmed)",
			"--mantine-color-dimmed": "color-mix(in srgb, var(--mantine-color-dark-2), var(--mantine-color-dark-1))",
			...variables("dark"),
		},
	};
};
