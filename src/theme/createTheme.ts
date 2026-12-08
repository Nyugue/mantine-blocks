import {
	Accordion,
	ActionIcon,
	Anchor,
	AppShell,
	Badge,
	Button,
	Card,
	Checkbox,
	type CSSVariablesResolver,
	colorsTuple,
	DEFAULT_THEME,
	Divider,
	Fieldset,
	HoverCard,
	Input,
	Kbd,
	type MantineRadius,
	type MantineThemeOverride,
	Menu,
	mergeThemeOverrides,
	Notification,
	NumberInput,
	Pagination,
	Paper,
	Popover,
	Radio,
	rem,
	Table,
	Tabs,
	virtualColor,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import chroma from "chroma-js";
import { tabularStyle } from "../core/format";
import appShellClasses from "./AppShell.module.css";
import { MANTINE_HUES } from "./palettes/mantine";
import toastClasses from "./Toast.module.css";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";

export type SchemeColor = string | { light: string; dark: string };

type MantineHue =
	| "gray"
	| "red"
	| "pink"
	| "grape"
	| "violet"
	| "indigo"
	| "blue"
	| "cyan"
	| "teal"
	| "green"
	| "lime"
	| "yellow"
	| "orange";

/** Every Mantine colour, plus any other, each named to its hue */
export type Hues<H = object> = Record<MantineHue | keyof H, string>;

export interface ThemeOptions<H extends Hues<H> = typeof MANTINE_HUES> {
	hues?: H;
	/** @default "blue" */
	primaryColor?: NoInfer<keyof H & string>;
	/** Tints the gray and dark palettes with its hue, never more strongly than a slate gray @default "gray" */
	neutralColor?: NoInfer<keyof H & string>;
	/** Colour of links */
	accentColor?: NoInfer<keyof H & string>;
	pageBackground?: SchemeColor;
	borderColor?: SchemeColor;
	/** Also sizes icon buttons to the inputs' height @default "default" */
	density?: "compact" | "default" | "comfortable";
	cornerRadius?: MantineRadius;
	buttonShadow?: string;
	cardShadow?: string;
	/** Theme colour of each tone @default { neutral: "gray", info: "blue", success: "green", warning: "orange", danger: "red" } */
	tones?: Partial<Record<Tone, NoInfer<keyof H & string>>>;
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

const defaultTones: Record<Tone, MantineHue> = {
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

const border = "var(--mantine-color-default-border)";
const borderShades = { "--mantine-color-gray-4": border, "--mantine-color-dark-4": border };

const borders: MantineThemeOverride = {
	components: {
		Input: Input.extend({
			styles: (_theme, props) => ({
				wrapper:
					!props.error && !props.success && (props.variant ?? "default") === "default" ? { "--input-bd": border } : {},
			}),
		}),
		Checkbox: Checkbox.extend({ styles: { input: borderShades } }),
		CheckboxIndicator: Checkbox.Indicator.extend({ styles: { indicator: borderShades } }),
		Radio: Radio.extend({ styles: { radio: borderShades } }),
		RadioIndicator: Radio.Indicator.extend({ styles: { indicator: borderShades } }),
		Pagination: Pagination.extend({ styles: { control: borderShades } }),
		Fieldset: Fieldset.extend({ styles: { root: { borderColor: border } } }),
		CheckboxCard: Checkbox.Card.extend({ styles: { card: { borderColor: border } } }),
		RadioCard: Radio.Card.extend({ styles: { card: { borderColor: border } } }),
		Notification: Notification.extend({ styles: { root: { borderColor: border } } }),
		Kbd: Kbd.extend({ styles: { root: { borderColor: border } } }),
		Divider: Divider.extend({ defaultProps: { color: border } }),
		Table: Table.extend({ defaultProps: { borderColor: border } }),
		Popover: Popover.extend({ styles: { dropdown: { "--popover-border-color": border } } }),
		Menu: Menu.extend({ styles: { dropdown: { "--popover-border-color": border } } }),
		HoverCard: HoverCard.extend({ styles: { dropdown: { "--popover-border-color": border } } }),
		Paper: Paper.extend({ styles: { root: { "--paper-border-color": border } } }),
		Card: Card.extend({ styles: { section: { "--border-color": border } } }),
		Accordion: Accordion.extend({ styles: { item: { "--item-border-color": border } } }),
		Tabs: Tabs.extend({ styles: { root: { "--tab-border-color": border } } }),
	},
};

function bothSchemes(color: SchemeColor, darkReference: string) {
	return typeof color === "string" ? { light: color, dark: withLightnessOf(color, darkReference) } : color;
}

export function createTheme<H extends Hues<H> = typeof MANTINE_HUES>(
	{
		hues = MANTINE_HUES as unknown as H,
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
	return mergeThemeOverrides(
		{
			autoContrast: true,
			cursorType: "pointer",
			respectReducedMotion: true,
			primaryColor: "primary",
			primaryShade: filledShade,
			...(cornerRadius !== undefined && { defaultRadius: cornerRadius }),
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
				// Little trick to force autoContrast
				Badge: Badge.extend({
					defaultProps: { color: "primary", tt: "none", fw: 500 },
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
				Notifications: Notifications.extend({
					classNames: toastClasses,
					defaultProps: { position: "bottom-center", limit: 3, autoClose: 5000 },
				}),
				CheckboxCard: Checkbox.Card.extend({ defaultProps: { p: "md" } }),
				RadioCard: Radio.Card.extend({ defaultProps: { p: "md" } }),
				ActionIcon: ActionIcon.extend({ defaultProps: { variant: "default" } }),
				InputClearButton: { defaultProps: { "aria-label": "Clear" } },
				CodeHighlightControl: { defaultProps: { size: "md" } },
				NumberInput: NumberInput.extend({ styles: { input: tabularStyle } }),
				...Object.fromEntries(dayPickers.map((name) => [name, dayPicker])),
				...(accentColor && { Anchor: Anchor.extend({ defaultProps: { c: "accent" } }) }),
				...(buttonShadow && { Button: Button.extend({ styles: { root: { boxShadow: buttonShadow } } }) }),
				...(cardShadow && { Card: Card.extend({ defaultProps: { shadow: cardShadow } }) }),
			},
			other: {
				...(pageBackground && { pageBackground: bothSchemes(pageBackground, dark[7]) }),
				...(borderColor && { borderColor: bothSchemes(borderColor, dark[4]) }),
			},
		},
		densities[density],
		borderColor ? borders : {},
		override,
	);
}

const readableText = {
	"--mantine-color-placeholder": "var(--mantine-color-dimmed)",
	"--mantine-color-dimmed": "color-mix(in srgb, var(--mantine-color-gray-6), var(--mantine-color-gray-7))",
	...Object.fromEntries(
		["info", "success", "warning", "danger"].map((tone) => [
			`--mantine-color-${tone}-text`,
			`var(--mantine-color-${tone}-9)`,
		]),
	),
};

export const cssVariablesResolver: CSSVariablesResolver = ({ other }) => {
	const variables = (scheme: "light" | "dark") => ({
		...(other.pageBackground && { "--mantine-color-body": other.pageBackground[scheme] }),
		...(other.borderColor && { "--mantine-color-default-border": other.borderColor[scheme] }),
	});

	return {
		variables: {},
		light: { ...readableText, ...variables("light") },
		dark: {
			"--mantine-color-placeholder": "var(--mantine-color-dimmed)",
			"--mantine-color-dimmed": "color-mix(in srgb, var(--mantine-color-dark-2), var(--mantine-color-dark-1))",
			...variables("dark"),
		},
	};
};
