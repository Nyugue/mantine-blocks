import {
	type CSSVariablesResolver,
	type MantineColor,
	MantineProvider,
	type MantineProviderProps,
	type MantineThemeOverride,
} from "@mantine/core";
import {
	createContext,
	type Dispatch,
	type ElementType,
	type SetStateAction,
	useContext,
	useMemo,
	useState,
	useSyncExternalStore,
} from "react";
import type { DateFormatOptions } from "../core/format";
import { ActionStoreContext, createActionStore } from "../shared/actions";
import type { FieldTypeDefinition } from "../shared/fieldTypes";
import { createShortcutStore, ShortcutStoreContext } from "../shared/shortcuts";
import { createTheme, cssVariablesResolver, type Hues, type ThemeOptions } from "./createTheme";
import type { MANTINE_HUES } from "./palettes/mantine";

/** The colour of each status, by namespace, as a tone or any theme colour: `{ invoice: { paid: "success", draft: "gray" } }` */
export type Statuses = Record<string, Record<string | number, MantineColor>>;

const noStatuses: Statuses = {};

const noFieldTypes: Record<string, FieldTypeDefinition> = {};

export interface FormatSettings extends DateFormatOptions {
	/** The browser's language without it. Set it when rendering on a server, so server and browser agree. */
	locale?: string;
	/** @default the browser's time zone, after UTC while a page rendered on a server hydrates */
	timeZone?: string;
	/** ISO 4217 code for amounts that come without one @default "EUR" */
	currency: string;
}

type FormatState = [FormatSettings, Dispatch<SetStateAction<FormatSettings>>];

const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

const noSubscription = () => () => {};

const withOwnVariables =
	(own: CSSVariablesResolver): CSSVariablesResolver =>
	(theme) => {
		const blocks = cssVariablesResolver(theme);
		const yours = own(theme);

		return {
			variables: { ...blocks.variables, ...yours.variables },
			light: { ...blocks.light, ...yours.light },
			dark: { ...blocks.dark, ...yours.dark },
		};
	};

const BlocksSettingsContext = createContext({
	linkComponent: "a" as ElementType,
	statuses: noStatuses,
	fieldTypes: noFieldTypes,
	formats: [{ currency: "EUR" }, () => {}] as FormatState,
});

type ThemeState<H extends Hues<H>> = [ThemeOptions<H>, Dispatch<SetStateAction<ThemeOptions<H>>>];

const BlocksThemeContext = createContext<ThemeState<Record<string, string>>>([{}, () => {}]);

export interface BlocksProviderProps<H extends Hues<H> = typeof MANTINE_HUES>
	extends Omit<MantineProviderProps, "theme"> {
	/** Starting theme options, which `useBlocksTheme` can change */
	defaultTheme?: ThemeOptions<H>;
	/** Starting format settings, which `useFormatSettings` can change */
	defaultFormats?: Partial<FormatSettings>;
	/** Passed to `createTheme` as Mantine overrides */
	override?: MantineThemeOverride;
	/** CSS variables of your own, set after the blocks' variables so yours win */
	cssVariablesResolver?: CSSVariablesResolver;
	/** Renders links with an `href`, such as your router's `Link` @default "a" */
	linkComponent?: ElementType;
	statuses?: Statuses;
	/** Field types of your own, or `dateFieldType` and `dateTimeFieldType` from `mantine-blocks/dates` and `resourceRelationFieldType` from `mantine-blocks/refine`, which filter hosts pick filters from */
	fieldTypes?: Record<string, FieldTypeDefinition>;
}

export function BlocksProvider<H extends Hues<H> = typeof MANTINE_HUES>({
	defaultTheme = {},
	override,
	cssVariablesResolver: ownVariables,
	linkComponent = "a",
	statuses = noStatuses,
	fieldTypes = noFieldTypes,
	defaultFormats,
	children,
	...others
}: BlocksProviderProps<H>) {
	const [theme, setTheme] = useState(defaultTheme);

	const themeState = useMemo(() => [theme, setTheme], [theme]);
	const mantineTheme = useMemo(() => createTheme(theme, override), [theme, override]);

	const [formats, setFormats] = useState<FormatSettings>({ currency: "EUR", ...defaultFormats });

	const [shortcuts] = useState(createShortcutStore);
	const [actions] = useState(createActionStore);

	const settings = useMemo(
		() => ({ linkComponent, statuses, fieldTypes, formats: [formats, setFormats] as FormatState }),
		[linkComponent, statuses, fieldTypes, formats],
	);

	return (
		<MantineProvider
			theme={mantineTheme}
			cssVariablesResolver={ownVariables ? withOwnVariables(ownVariables) : cssVariablesResolver}
			{...others}
		>
			<BlocksThemeContext value={themeState as unknown as ThemeState<Record<string, string>>}>
				<BlocksSettingsContext value={settings}>
					<ShortcutStoreContext value={shortcuts}>
						<ActionStoreContext value={actions}>{children}</ActionStoreContext>
					</ShortcutStoreContext>
				</BlocksSettingsContext>
			</BlocksThemeContext>
		</MantineProvider>
	);
}

export function useBlocksSettings() {
	return useContext(BlocksSettingsContext);
}

export function useFormatSettings() {
	const [formats, setFormats] = useContext(BlocksSettingsContext).formats;
	const timeZone = useSyncExternalStore(
		noSubscription,
		() => browserTimeZone,
		() => "UTC",
	);

	return useMemo(
		() => [{ ...formats, timeZone: formats.timeZone ?? timeZone }, setFormats] as const,
		[formats, setFormats, timeZone],
	);
}

export function useBlocksTheme<H extends Hues<H> = typeof MANTINE_HUES>() {
	return useContext(BlocksThemeContext) as unknown as ThemeState<H>;
}
