import { Box, ScrollArea, TextInput, type TextInputProps, Tooltip, VisuallyHidden } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { type ReactNode, useState } from "react";

/** A list longer than this gets a search field, as `WorkspaceSwitcher`'s does */
export const searchThreshold = 7;

/** The height a long list scrolls within */
export const listMaxHeight = "var(--blocks-scroll-height)";

/** The pills a multiple input shows before "+N" */
export const maxDisplayedValues = 3;

export function useListSearch<Item>(items: Item[], labelOf: (item: Item) => string) {
	const [query, setQuery] = useState("");

	const words = query.trim().toLowerCase();
	const matching = words === "" ? items : items.filter((item) => labelOf(item).toLowerCase().includes(words));

	return { searchable: items.length > searchThreshold, query, setQuery, matching };
}

/** Scrolls a list that has a search within `listMaxHeight`, with room for its items' focus rings */
export function ListScrollArea({ scrollable, children }: { scrollable: boolean; children: ReactNode }) {
	if (!scrollable) {
		return children;
	}

	return (
		<ScrollArea.Autosize mah={listMaxHeight} m="calc(var(--mantine-spacing-xs) / -2)">
			<Box p="calc(var(--mantine-spacing-xs) / 2)">{children}</Box>
		</ScrollArea.Autosize>
	);
}

export function ListSearchInput({
	label,
	value,
	onChange,
	...others
}: Omit<TextInputProps, "label" | "value" | "onChange"> & {
	label: string;
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<TextInput
			data-autofocus
			aria-label={label}
			placeholder={label}
			leftSection={<IconSearch size="1em" aria-hidden />}
			value={value}
			onChange={(event) => onChange(event.currentTarget.value)}
			{...others}
		/>
	);
}

/** "+N" for the values a pill input doesn't show, which it names in a tooltip and to screen readers */
export function MoreValues({ names }: { names: string[] }) {
	const text = names.join(", ");

	return (
		<Tooltip label={text} multiline>
			<span>
				+{names.length}
				<VisuallyHidden>: {text}</VisuallyHidden>
			</span>
		</Tooltip>
	);
}
