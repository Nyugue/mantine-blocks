import {
	type CSSVariablesResolver,
	type MantineColor,
	MantineProvider,
	type MantineProviderProps,
	type MantineThemeOverride,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { QueryClient, QueryClientContext, QueryClientProvider } from "@tanstack/react-query";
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
import type { Can } from "../shared/access";
import { ActionStoreContext, createActionStore } from "../shared/actions";
import type { ChartTypeDefinition } from "../shared/chartTypes";
import type { FieldTypeDefinition } from "../shared/fieldTypes";
import { type ResourceDefinition, ResourceProvider } from "../shared/resources";
import { createShortcutStore, ShortcutStoreContext } from "../shared/shortcuts";
import { type BlocksStores, NotificationsStoreContext, PreferencesContext, usePreference } from "../shared/stores";
import { createTheme, cssVariablesResolver, type Hues, type ThemeOptions } from "./createTheme";
import type { MANTINE_HUES } from "./palettes/mantine";

/** The colour of each status, a tone or any theme colour, by namespace: a map such as `{ invoice: { paid: "success", draft: "gray" } }`, or a function for colours that follow a rule */
export type Statuses = Record<
	string,
	Record<string | number, MantineColor> | ((status: string | number) => MantineColor | undefined)
>;

const noStatuses: Statuses = {};

const noFieldTypes: Record<string, FieldTypeDefinition> = {};
const noChartTypes: Record<string, ChartTypeDefinition> = {};

const noResources: ResourceDefinition[] = [];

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
	chartTypes: noChartTypes,
	formats: [{ currency: "EUR" }, () => {}] as FormatState,
});

type ThemeState<H extends Hues<H>> = [ThemeOptions<H>, Dispatch<SetStateAction<ThemeOptions<H>>>];

const NestedContext = createContext(false);

const BlocksThemeContext = createContext<ThemeState<Record<string, string>>>([{}, () => {}]);

export interface BlocksProviderProps<H extends Hues<H> = typeof MANTINE_HUES>
	extends Omit<MantineProviderProps, "theme"> {
	/** The theme options until `useBlocksTheme` changes them, which the preferences then remember */
	defaultTheme?: ThemeOptions<H>;
	/** The format settings until `useFormatSettings` changes them, which the preferences then remember */
	defaultFormats?: Partial<FormatSettings>;
	/** Stores of your own in place of the blocks', to fill or read them outside React: `preferences` to keep them on your backend, `actions`, `shortcuts` and `notifications` */
	stores?: Partial<BlocksStores>;
	/** Passed to `createTheme` as Mantine overrides */
	override?: MantineThemeOverride;
	/** CSS variables of your own, set after the blocks' variables so yours win */
	cssVariablesResolver?: CSSVariablesResolver;
	/** Renders links with an `href`, such as your router's `Link` @default "a" */
	linkComponent?: ElementType;
	statuses?: Statuses;
	/** Field types of your own, or a built-in one replaced, which filter hosts, tables and forms pick from */
	fieldTypes?: Record<string, FieldTypeDefinition>;
	/** Chart types of your own, or a built-in one replaced, which `Dashboard` picks from by a metric's `type` */
	chartTypes?: Record<string, ChartTypeDefinition>;
	/** Your resources, from `defineResource`, which blocks read by name or find from an id */
	resources?: ResourceDefinition[];
	/** Your access checks, sync or async, which `ResourceGate`, `useAccess` and a resource's `actions` ask as `{ resource, action, record }`. A refusal with a `reason` disables the action with it; one without hides it. Answers refetch with their resource. */
	can?: Can;
}

export function BlocksProvider<H extends Hues<H> = typeof MANTINE_HUES>({
	defaultTheme = {},
	override,
	cssVariablesResolver: ownVariables,
	linkComponent = "a",
	statuses = noStatuses,
	fieldTypes = noFieldTypes,
	chartTypes = noChartTypes,
	resources = noResources,
	can,
	defaultFormats,
	stores,
	children,
	...others
}: BlocksProviderProps<H>) {
	const fromContext = useContext(PreferencesContext);
	const preferences = stores?.preferences ?? fromContext;
	const outerNotifications = useContext(NotificationsStoreContext);
	const notifications = stores?.notifications ?? outerNotifications;

	// A provider inside another keeps its theme and formats to itself
	const nested = useContext(NestedContext);
	const [startingTheme] = useState(defaultTheme);
	const [theme, setTheme] = usePreference<ThemeOptions<H>>(nested ? undefined : "theme", startingTheme, preferences);

	const themeState = useMemo(() => [theme, setTheme], [theme, setTheme]);
	const mantineTheme = useMemo(() => createTheme(theme, override), [theme, override]);

	const [startingFormats] = useState((): FormatSettings => ({ currency: "EUR", ...defaultFormats }));
	const [formats, setFormats] = usePreference(nested ? undefined : "formats", startingFormats, preferences);

	const outerClient = useContext(QueryClientContext);
	const [ownClient] = useState(() => outerClient ?? new QueryClient());

	const [ownShortcuts] = useState(createShortcutStore);
	const [ownActions] = useState(createActionStore);
	const shortcuts = stores?.shortcuts ?? ownShortcuts;
	const actions = stores?.actions ?? ownActions;

	const settings = useMemo(
		() => ({ linkComponent, statuses, fieldTypes, chartTypes, formats: [formats, setFormats] as FormatState }),
		[linkComponent, statuses, fieldTypes, chartTypes, formats, setFormats],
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
						<ActionStoreContext value={actions}>
							<QueryClientProvider client={outerClient ?? ownClient}>
								<NestedContext value>
									<PreferencesContext value={preferences}>
										<NotificationsStoreContext value={notifications}>
											<ResourceProvider resources={resources} can={can}>
												<Notifications store={notifications} />
												{children}
											</ResourceProvider>
										</NotificationsStoreContext>
									</PreferencesContext>
								</NestedContext>
							</QueryClientProvider>
						</ActionStoreContext>
					</ShortcutStoreContext>
				</BlocksSettingsContext>
			</BlocksThemeContext>
		</MantineProvider>
	);
}

export function useBlocksSettings() {
	return useContext(BlocksSettingsContext);
}

/** False on a server and while its page hydrates, for values the server can't know or names differently */
export const useHydrated = () =>
	useSyncExternalStore(
		noSubscription,
		() => true,
		() => false,
	);

export function useFormatSettings() {
	const [formats, setFormats] = useContext(BlocksSettingsContext).formats;
	const timeZone = useHydrated() ? browserTimeZone : "UTC";

	return useMemo(
		() => [{ ...formats, timeZone: formats.timeZone ?? timeZone }, setFormats] as const,
		[formats, setFormats, timeZone],
	);
}

export function useBlocksTheme<H extends Hues<H> = typeof MANTINE_HUES>() {
	return useContext(BlocksThemeContext) as unknown as ThemeState<H>;
}
