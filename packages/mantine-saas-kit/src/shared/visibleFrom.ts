import type { MantineBreakpoint, MantineTheme } from "@mantine/core";

export const visibleFrom = (breakpoint: MantineBreakpoint) => (theme: MantineTheme) =>
	`(min-width: ${theme.breakpoints[breakpoint]})`;
