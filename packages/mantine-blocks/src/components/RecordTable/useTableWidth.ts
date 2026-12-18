import { useMergedRef } from "@mantine/hooks";
import { type Ref, useCallback, useRef, useState } from "react";

/**
 * The width the table takes, measured on its root or on the cards shown in its place, so the switch to cards
 * follows the same container that hides its columns. `tableRef` goes to the table, merged with the app's own, and
 * `cardsRef` to the cards' root.
 */
export function useTableWidth(ownTableRef?: Ref<HTMLTableElement>) {
	const [width, setWidth] = useState(0);

	const observer = useRef<ResizeObserver>(null);

	const cardsRef = useCallback((element: HTMLElement | null) => {
		observer.current?.disconnect();
		observer.current = null;

		if (!element) {
			return;
		}

		observer.current = new ResizeObserver(([entry]) => setWidth(entry?.borderBoxSize?.[0]?.inlineSize ?? 0));
		observer.current.observe(element);
	}, []);
	const measureTable = useCallback(
		(table: HTMLTableElement | null) => cardsRef(table?.closest<HTMLElement>(".mantine-datatable") ?? null),
		[cardsRef],
	);

	const tableRef = useMergedRef(measureTable, ownTableRef);

	return { width, tableRef, cardsRef };
}
