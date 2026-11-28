import { MantineProvider, type MantineProviderProps, type MantineThemeOverride } from "@mantine/core";
import {
	createContext,
	type Dispatch,
	type ElementType,
	type SetStateAction,
	useContext,
	useMemo,
	useState,
} from "react";
import { createTheme, cssVariablesResolver, type Hues, type ThemeOptions, type Tone } from "./createTheme";
import type { SHADCN_HUES } from "./palettes/shadcn";

/** The tone of each status, by namespace: `{ invoice: { paid: "success" } }` */
export type Statuses = Record<string, Record<string | number, Tone>>;

const noStatuses: Statuses = {};

const BlocksSettingsContext = createContext({ linkComponent: "a" as ElementType, statuses: noStatuses });

type ThemeState<H extends Hues<H>> = [ThemeOptions<H>, Dispatch<SetStateAction<ThemeOptions<H>>>];

const BlocksThemeContext = createContext<ThemeState<Record<string, string>>>([{}, () => {}]);

export interface BlocksProviderProps<H extends Hues<H> = typeof SHADCN_HUES>
	extends Omit<MantineProviderProps, "theme" | "cssVariablesResolver"> {
	/** Starting theme options, which `useBlocksTheme` can change */
	defaultTheme?: ThemeOptions<H>;
	/** Passed to `createTheme` as Mantine overrides */
	override?: MantineThemeOverride;
	/** Renders links, such as your router's `Link` @default "a" */
	linkComponent?: ElementType;
	statuses?: Statuses;
}

/** MantineProvider with a theme from `createTheme` */
export function BlocksProvider<H extends Hues<H> = typeof SHADCN_HUES>({
	defaultTheme = {},
	override,
	linkComponent = "a",
	statuses = noStatuses,
	children,
	...others
}: BlocksProviderProps<H>) {
	const themeState = useState(defaultTheme);
	const mantineTheme = useMemo(() => createTheme(themeState[0], override), [themeState[0], override]);
	const settings = useMemo(() => ({ linkComponent, statuses }), [linkComponent, statuses]);

	return (
		<MantineProvider theme={mantineTheme} cssVariablesResolver={cssVariablesResolver} {...others}>
			<BlocksThemeContext.Provider value={themeState as unknown as ThemeState<Record<string, string>>}>
				<BlocksSettingsContext.Provider value={settings}>{children}</BlocksSettingsContext.Provider>
			</BlocksThemeContext.Provider>
		</MantineProvider>
	);
}

export function useBlocksSettings() {
	return useContext(BlocksSettingsContext);
}

export function useBlocksTheme<H extends Hues<H> = typeof SHADCN_HUES>() {
	return useContext(BlocksThemeContext) as unknown as ThemeState<H>;
}
