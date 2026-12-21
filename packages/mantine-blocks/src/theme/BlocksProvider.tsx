import { type CodeHighlightAdapter, CodeHighlightAdapterProvider } from "@mantine/code-highlight";
import {
	type CSSVariablesResolver,
	type MantineColor,
	MantineProvider,
	type MantineProviderProps,
	type MantineThemeOverride,
} from "@mantine/core";
import { DatesProvider, type DatesProviderSettings } from "@mantine/dates";
import { Notifications } from "@mantine/notifications";
import {
	MutationCache,
	QueryClient,
	type QueryClientConfig,
	QueryClientContext,
	QueryClientProvider,
} from "@tanstack/react-query";
import {
	type ComponentType,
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
import type { ChartTypeDefinition } from "../shared/chartTypes";
import type { FieldTypeDefinition } from "../shared/fieldTypes";
import { usePrintScheme } from "../shared/printScheme";
import { createShortcutStore, ShortcutStoreContext } from "../shared/shortcuts";
import {
	type BlocksStores,
	FavoritesContext,
	NotificationsStoreContext,
	PreferencesContext,
	useSettingsPreference,
} from "../shared/stores";
import { createTheme, cssVariablesResolver, type ThemeOptions } from "./createTheme";

/** The colour of each status, a tone or any theme colour, by namespace: a map such as `{ invoice: { paid: "success", draft: "gray" } }`, or a function for colours that follow a rule */
export type Statuses = Record<
	string,
	Record<string | number, MantineColor> | ((status: string | number) => MantineColor | undefined)
>;

const noStatuses: Statuses = {};

const noFieldTypes: Record<string, FieldTypeDefinition> = {};
const noChartTypes: Record<string, ChartTypeDefinition> = {};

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

export interface BlockerProps {
	/** The question the modal asks */
	message: string;
	/** The button that leaves without saving */
	leaveLabel: string;
	/** The button that stays on the form */
	stayLabel: string;
}

const noBlocker = () => null;

const BlocksSettingsContext = createContext({
	linkComponent: "a" as ElementType,
	blockerComponent: noBlocker as ComponentType<BlockerProps>,
	statuses: noStatuses,
	fieldTypes: noFieldTypes,
	chartTypes: noChartTypes,
	formats: [{ currency: "EUR" }, () => {}] as FormatState,
});

type ThemeState<H extends Record<string, string>> = [ThemeOptions<H>, Dispatch<SetStateAction<ThemeOptions<H>>>];

const NestedContext = createContext(false);

const BlocksThemeContext = createContext<ThemeState<Record<string, string>>>([{}, () => {}]);

export interface BlocksProviderProps<H extends Record<string, string> = Record<never, string>>
	extends Omit<MantineProviderProps, "theme"> {
	/** The theme options until `useBlocksTheme` changes them, which the preferences then remember */
	defaultTheme?: ThemeOptions<H>;
	/** The format settings until `useFormatSettings` changes them, which the preferences then remember */
	defaultFormats?: Partial<FormatSettings>;
	/** Stores of your own in place of the blocks', to fill or read them outside React: `preferences` and `favorites` to keep them on your backend, `actions`, `shortcuts` and `notifications` */
	stores?: Partial<BlocksStores>;
	/** Passed to `createTheme` as Mantine overrides */
	override?: MantineThemeOverride;
	/** CSS variables of your own, set after the blocks' variables so yours win */
	cssVariablesResolver?: CSSVariablesResolver;
	/** Highlights code in `CodeHighlight` and the blocks built on it, such as Mantine's `createShikiAdapter` */
	codeHighlightAdapter?: CodeHighlightAdapter;
	/** Renders links, such as your router's `Link` as it is: it gets the address as both `href` and `to` @default "a" */
	linkComponent?: ElementType;
	/** Asks in a modal before the app navigates away from a form with unsaved changes, such as `RouterBlocker` from `mantine-blocks/react-router`. Without it, only closing the tab warns. */
	blockerComponent?: ComponentType<BlockerProps>;
	statuses?: Statuses;
	/** Field types of your own, or a built-in one replaced, which filter hosts, tables and forms pick from */
	fieldTypes?: Record<string, FieldTypeDefinition>;
	/** Chart types of your own, or a built-in one replaced, which `Dashboard` picks from by a metric's `type` */
	chartTypes?: Record<string, ChartTypeDefinition>;
}

/** Hands a router's link the address as `to` as well as `href`, so react-router's or TanStack Router's `Link` works as it is */
function withTo(Link: ElementType) {
	return function RouterLink({ href, ...props }: { href?: string }) {
		return <Link href={href} to={href} {...props} />;
	};
}

/** The date pickers' language and first day of the week, from the formats' locale. Month names also need the app to import `dayjs/locale/<language>`. */
function datesSettings(locale: string | undefined): Partial<DatesProviderSettings> {
	if (!locale) {
		return {};
	}

	const tag = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number } };
	const firstDay = tag.getWeekInfo?.().firstDay;

	return {
		locale: tag.language,
		...(firstDay !== undefined && { firstDayOfWeek: (firstDay % 7) as DatesProviderSettings["firstDayOfWeek"] }),
	};
}

/** A TanStack Query client whose mutations, every block's action among them, refresh the queries on screen once they succeed, after the app's own `mutationCache` callbacks: for an app that brings its own client */
export function createQueryClient(config: QueryClientConfig = {}) {
	const mutationCache = config.mutationCache ?? new MutationCache();

	const { onSuccess } = mutationCache.config;

	const client = new QueryClient({ ...config, mutationCache });

	mutationCache.config = {
		...mutationCache.config,
		onSuccess: async (...args) => {
			await onSuccess?.(...args);
			await client.invalidateQueries();
		},
	};

	return client;
}

export function BlocksProvider<H extends Record<string, string> = Record<never, string>>({
	defaultTheme = {},
	override,
	cssVariablesResolver: ownVariables,
	codeHighlightAdapter,
	linkComponent = "a",
	blockerComponent = noBlocker,
	statuses = noStatuses,
	fieldTypes = noFieldTypes,
	chartTypes = noChartTypes,
	defaultFormats,
	stores,
	children,
	...others
}: BlocksProviderProps<H>) {
	const [startingTheme] = useState(defaultTheme);
	const [startingFormats] = useState((): FormatSettings => ({ currency: "EUR", ...defaultFormats }));
	const [ownShortcuts] = useState(createShortcutStore);
	const [ownActions] = useState(createActionStore);

	const link = useMemo(() => (linkComponent === "a" ? linkComponent : withTo(linkComponent)), [linkComponent]);

	usePrintScheme();

	const fromContext = useContext(PreferencesContext);
	const preferences = stores?.preferences ?? fromContext;
	const outerFavorites = useContext(FavoritesContext);
	const favorites = stores?.favorites ?? outerFavorites;
	const outerNotifications = useContext(NotificationsStoreContext);
	const notifications = stores?.notifications ?? outerNotifications;

	// A provider inside another keeps its theme and formats to itself
	const nested = useContext(NestedContext);
	const outerClient = useContext(QueryClientContext);

	const [ownClient] = useState(() => outerClient ?? createQueryClient());

	const [theme, setTheme] = useSettingsPreference<ThemeOptions<H>>(
		nested ? undefined : "theme",
		startingTheme,
		preferences,
	);

	const themeState = useMemo(() => [theme, setTheme], [theme, setTheme]);
	const mantineTheme = useMemo(() => createTheme(theme, override), [theme, override]);

	const [formats, setFormats] = useSettingsPreference(nested ? undefined : "formats", startingFormats, preferences);
	const shortcuts = stores?.shortcuts ?? ownShortcuts;
	const actions = stores?.actions ?? ownActions;
	const settings = useMemo(
		() => ({
			linkComponent: link,
			blockerComponent,
			statuses,
			fieldTypes,
			chartTypes,
			formats: [formats, setFormats] as FormatState,
		}),
		[link, blockerComponent, statuses, fieldTypes, chartTypes, formats, setFormats],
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
										<FavoritesContext value={favorites}>
											<NotificationsStoreContext value={notifications}>
												{nested && notifications === outerNotifications ? null : (
													<Notifications store={notifications} />
												)}
												<DatesProvider settings={datesSettings(formats.locale)}>
													{codeHighlightAdapter ? (
														<CodeHighlightAdapterProvider adapter={codeHighlightAdapter}>
															{children}
														</CodeHighlightAdapterProvider>
													) : (
														children
													)}
												</DatesProvider>
											</NotificationsStoreContext>
										</FavoritesContext>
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

export function useBlocksTheme<H extends Record<string, string> = Record<never, string>>() {
	return useContext(BlocksThemeContext) as unknown as ThemeState<H>;
}
