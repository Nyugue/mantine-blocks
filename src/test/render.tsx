import { createTheme, MantineProvider, type MantineThemeOverride } from "@mantine/core";
import { type RenderOptions, render as testingLibraryRender } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

export function render(ui: ReactElement, { theme, ...options }: RenderOptions & { theme?: MantineThemeOverride } = {}) {
	return testingLibraryRender(ui, {
		wrapper: ({ children }: { children: ReactNode }) => (
			<MantineProvider theme={theme ?? createTheme({})} env="test">
				{children}
			</MantineProvider>
		),
		...options,
	});
}
