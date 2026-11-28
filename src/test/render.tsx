import type { MantineThemeOverride } from "@mantine/core";
import { type RenderOptions, render as testingLibraryRender } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { BlocksProvider } from "../theme/BlocksProvider";

export function render(ui: ReactElement, { theme, ...options }: RenderOptions & { theme?: MantineThemeOverride } = {}) {
	return testingLibraryRender(ui, {
		wrapper: ({ children }: { children: ReactNode }) => (
			<BlocksProvider override={theme} env="test">
				{children}
			</BlocksProvider>
		),
		...options,
	});
}
