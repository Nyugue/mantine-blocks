import { ScrollArea, type ScrollAreaAutosizeProps, Stack, type StackProps } from "@mantine/core";
import type { CSSProperties } from "react";

interface ScrollListProps extends Omit<ScrollAreaAutosizeProps, "children"> {
	gap?: StackProps["gap"];
	children: StackProps["children"];
	listProps?: StackProps & { "aria-labelledby"?: string };
}

/** Rows in a stack that scrolls past `mah`, as wide as its container, with room for the rows' focus rings */
export function ScrollList({ gap, listProps, children, ...others }: ScrollListProps) {
	return (
		<ScrollArea.Autosize
			scrollbars="y"
			offsetScrollbars="present"
			m="calc(var(--mantine-spacing-xs) / -2)"
			style={{ "--scrollarea-content-min-width": "0" } as CSSProperties}
			{...others}
		>
			<Stack gap={gap} p="xs" {...listProps}>
				{children}
			</Stack>
		</ScrollArea.Autosize>
	);
}
