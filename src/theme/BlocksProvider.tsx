import { MantineProvider, type MantineProviderProps, type MantineThemeOverride } from "@mantine/core";
import { createContext, type ElementType, useContext, useMemo } from "react";
import { createTheme, cssVariablesResolver, type Hues, type ThemeOptions, type Tone } from "./createTheme";
import type { SHADCN_HUES } from "./palettes/shadcn";

/** The tone of each status, by namespace: `{ invoice: { paid: "success" } }` */
export type Statuses = Record<string, Record<string | number, Tone>>;

const noStatuses: Statuses = {};

const BlocksSettingsContext = createContext({ linkComponent: "a" as ElementType, statuses: noStatuses });

export interface BlocksProviderProps<H extends Hues<H> = typeof SHADCN_HUES>
	extends Omit<MantineProviderProps, "theme" | "cssVariablesResolver"> {
	theme?: ThemeOptions<H>;
	/** Passed to `createTheme` as Mantine overrides */
	override?: MantineThemeOverride;
	/** Renders links, such as your router's `Link` @default "a" */
	linkComponent?: ElementType;
	statuses?: Statuses;
}

/** MantineProvider with a theme from `createTheme` */
export function BlocksProvider<H extends Hues<H> = typeof SHADCN_HUES>({
	theme,
	override,
	linkComponent = "a",
	statuses = noStatuses,
	children,
	...others
}: BlocksProviderProps<H>) {
	const mantineTheme = useMemo(() => createTheme(theme, override), [theme, override]);
	const settings = useMemo(() => ({ linkComponent, statuses }), [linkComponent, statuses]);

	return (
		<MantineProvider theme={mantineTheme} cssVariablesResolver={cssVariablesResolver} {...others}>
			<BlocksSettingsContext.Provider value={settings}>{children}</BlocksSettingsContext.Provider>
		</MantineProvider>
	);
}

export function useBlocksSettings() {
	return useContext(BlocksSettingsContext);
}
