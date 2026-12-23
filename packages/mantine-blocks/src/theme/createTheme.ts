import {
	ActionIcon,
	Alert,
	Anchor,
	AppShell,
	Avatar,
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
	Highlight,
	Input,
	type MantineRadius,
	type MantineThemeOverride,
	Menu,
	Modal,
	mergeThemeOverrides,
	NavLink,
	NumberInput,
	Pill,
	PillsInputField,
	Popover,
	Radio,
	rem,
	SegmentedControl,
	Table,
	Tabs,
	Text,
	ThemeIcon,
	Title,
	Tooltip,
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
import sizes from "./Sizes.module.css";
import tabsClasses from "./Tabs.module.css";
import "./print.css";
import "./text.css";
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
		dark: tinted(dark, () => strength / 2),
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

const codeControls = { styles: { controls: { top: "calc(var(--mantine-spacing-xs) - 3px)" } } };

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

const withinScreen = { maxWidth: "calc(100vw - 2 * var(--mantine-spacing-md))" };

export function createTheme<H extends Record<string, string> = Record<never, string>>(
	{
		hues: appHues = {} as H,
		primaryColor = "blue",
		neutralColor = "gray",
		accentColor,
		pageBackground,
		borderColor,
		cornerRadius,
		buttonShadow,
		cardShadow,
		tones,
	}: ThemeOptions<H> = {},
	override: MantineThemeOverride = {},
): MantineThemeOverride {
	const hues = { ...defaultHues, ...appHues };
	const page = pageBackground && bothSchemes(pageBackground, dark[8]);
	const neutral = neutrals(hues[neutralColor]);

	return mergeThemeOverrides(
		{
			respectReducedMotion: true,
			primaryColor: "primary",
			primaryShade: filledShade,
			black: neutral.dark[8],
			// The app's titles, as small as its text as Linear's: a page's, a section's and a card's set apart by their weight and place
			headings: {
				fontWeight: "600",
				sizes: {
					h1: {
						fontSize: "var(--mantine-font-size-sm)",
						fontWeight: "500",
						lineHeight: "var(--mantine-line-height-sm)",
					},
					h2: { fontSize: "var(--mantine-font-size-sm)", lineHeight: "var(--mantine-line-height-sm)" },
					h3: { fontSize: "var(--mantine-font-size-md)", lineHeight: "var(--mantine-line-height-md)" },
				},
			},
			// The text roles a block names in `size`: a secondary line, a label over a group of rows, and a figure or a page's title standing on its own
			fontSizes: {
				detail: "var(--mantine-font-size-xs)",
				"section-label": "var(--mantine-font-size-xs)",
				display: rem(24),
			},
			lineHeights: {
				detail: "var(--mantine-line-height-xs)",
				"section-label": "var(--mantine-line-height-xs)",
				display: "1.3",
			},
			fontWeights: { medium: "500" },
			...(cornerRadius !== undefined && { defaultRadius: cornerRadius }),
			luminanceThreshold: 0.179,
			spacing: { xs: rem(4), sm: rem(8), md: rem(12), lg: rem(16), xl: rem(24) },
			variantColorResolver,
			colors: {
				...Object.fromEntries(Object.entries(hues).map(([name, hue]) => [name, palette(hue)])),
				primary: palette(hues[primaryColor]),
				...neutral,
				accent: palette(hues[accentColor ?? primaryColor]),
				...Object.fromEntries(
					Object.entries({ ...defaultTones, ...tones }).map(([name, color]) => [
						name,
						virtualColor({ name, light: color, dark: color }),
					]),
				),
			},
			components: {
				...sized("sm", [
					"Pagination",
					"Toggle",
					"Slider",
					"RangeSlider",
					"Rating",
					"Stepper",
					"Progress",
					"ProgressRoot",
					"Burger",
					"List",
					"EmptyState",
					"Stat",
				]),
				// An indicator holds a count
				Indicator: { defaultProps: { size: 16 } },
				Kbd: { defaultProps: { size: "xs" } },
				// An avatar beside a line of text, such as a menu's or a row's, and `size="display"` heading a card
				Avatar: Avatar.extend({ defaultProps: { size: "sm" }, classNames: { placeholder: iconSections.avatar } }),
				// An icon heading a row of two lines, such as a session's or a passkey's, and `size="display"` heading a card
				ThemeIcon: ThemeIcon.extend({ defaultProps: { size: "lg" }, classNames: { root: iconSections.themeIcon } }),
				Alert: Alert.extend({ classNames: { icon: iconSections.section } }),
				// Text is the controls' size, so a block never sets one
				Text: Text.extend({ defaultProps: { size: "sm" } }),
				Highlight: Highlight.extend({ defaultProps: { size: "sm" } }),
				Tooltip: Tooltip.extend({
					styles: (_theme, { multiline }) => ({
						tooltip: multiline ? { maxWidth: "var(--blocks-popover-width)" } : {},
					}),
				}),
				// A dropdown never runs off a narrow screen
				Popover: Popover.extend({ styles: { dropdown: withinScreen } }),
				Input: Input.extend({ classNames: { wrapper: sizes.input, input: sizes.inputField } }),
				SegmentedControl: SegmentedControl.extend({ classNames: { root: sizes.segmentedControl } }),
				Badge: Badge.extend({
					defaultProps: { size: "sm", tt: "none", fw: 500 },
					// A label never shrinks out of sight, such as a lone status in a narrow table column
					styles: { root: { letterSpacing: 0, minWidth: "max-content" } },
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
				// A button that completes a task, such as a form's submit, says `variant="filled"`; every other one is quiet
				Button: Button.extend({
					defaultProps: { variant: "default" },
					// `size="compact"` sits in a line of text and takes its size, as Mantine's compact sizes do at sm
					vars: (_theme, { size }) => ({
						root:
							size === "compact"
								? { "--button-height": "1.8em", "--button-padding-x": "0.6em", "--button-fz": "inherit" }
								: {},
					}),
					classNames: {
						root: `${buttonClasses.root} ${buttonClasses.raised} ${sizes.button}`,
						section: iconSections.section,
					},
					...(buttonShadow && { styles: { root: { boxShadow: buttonShadow } } }),
				}),
				Menu: Menu.extend({
					classNames: { item: menuClasses.item, itemSection: iconSections.section },
					styles: { dropdown: withinScreen },
				}),
				Pill: Pill.extend({ classNames: { remove: pillsClasses.remove } }),
				PillsInputField: PillsInputField.extend({ classNames: { field: pillsClasses.field } }),
				Tabs: Tabs.extend({
					defaultProps: { variant: "pills" },
					classNames: { ...tabsClasses, tabSection: iconSections.section },
				}),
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
					defaultProps: { variant: "subtle", color: "neutral", size: "input-xs" },
					// `size="compact"` sits in a line of text, as Mantine's sm does beside sm text
					vars: (_theme, { size }) => ({ root: size === "compact" ? { "--ai-size": "1.6em" } : {} }),
				}),
				// `size="display"` is a figure or a page's own title, such as a sign-in card's, which Title doesn't resolve as Text does
				Title: Title.extend({
					vars: (_theme, { size }) => ({
						root:
							size === "display"
								? {
										"--title-fz": "var(--mantine-font-size-display)",
										"--title-lh": "var(--mantine-line-height-display)",
									}
								: {},
					}),
				}),
				CloseButton: CloseButton.extend({ defaultProps: { variant: "transparent" }, classNames: closeButtonClasses }),
				InputClearButton: { defaultProps: { "aria-label": "Clear" } },
				TimePicker: { defaultProps: { clearButtonProps: { "aria-label": "Clear" } } },
				CodeHighlightControl: { defaultProps: { size: "md" } },
				CodeHighlight: codeControls,
				CodeHighlightTabs: codeControls,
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
				Anchor: Anchor.extend({ defaultProps: { size: "sm", ...(accentColor && { c: "accent" }) } }),
				...(cardShadow && { Card: Card.extend({ defaultProps: { shadow: cardShadow } }) }),
			},
			...(page && { surfaces: { light: { page: page.light }, dark: { page: page.dark } } }),
			other: {
				...(borderColor && { borderColor: bothSchemes(borderColor, dark[5]) }),
			},
		},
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
			// The height and the text of every control, for a block's own, such as a filter chip or an inline edit's value
			"--blocks-control-height": rem(30),
			"--blocks-control-font-size": "var(--mantine-font-size-sm)",
			// The weight of a focus ring, a drop target's outline and the current row's mark
			"--blocks-outline-width": rem(2),
			// An icon beside text, such as a navigation link's
			"--blocks-icon-size": "1.15em",
			// A card standing on a page of its own, such as a sign-in form
			"--blocks-card-width": rem(400),
			// The width a page of forms or prose keeps, such as a settings page
			"--blocks-measure": rem(720),
			// A column beside others, such as a board's or a settings page's navigation
			"--blocks-column-width": rem(256),
			// The most a table cell's text runs on one line before it truncates
			"--blocks-cell-width": "25em",
			// A floating box's width for a few lines or a picker, such as a multiline tooltip, a confirmation or a filter's picker
			"--blocks-popover-width": rem(280),
			// The height a list or a code block scrolls past, such as a dropdown's options or an error's trace
			"--blocks-scroll-height": rem(280),
			// An avatar or an icon heading a card of its own, such as an invitation's
			"--avatar-size-display": rem(48),
			"--ti-size-display": rem(48),
			"--mantine-datatable-border-color-light": "var(--mantine-color-border)",
			"--mantine-datatable-border-color-dark": "var(--mantine-color-border)",
			"--mantine-datatable-selection-color-light": selectedRow,
			"--mantine-datatable-selection-color-dark": selectedRow,
		},
		light: { ...readableText, ...variables("light") },
		dark: {
			"--mantine-color-text": "color-mix(in srgb, var(--mantine-color-dark-0), var(--mantine-color-white))",
			"--mantine-color-placeholder": "var(--mantine-color-dimmed)",
			"--mantine-color-dimmed": "color-mix(in srgb, var(--mantine-color-dark-2), var(--mantine-color-dark-1))",
			...variables("dark"),
		},
	};
};
