import { useState } from "react";

/** How many more items a list draws each time its end comes into view, as `RecordTable` draws its rows */
export const itemsPerLoad = 50;

/** The first items of a list the app doesn't page itself, and a `LoadMore`'s `hasMore` and `onLoadMore` that draw the next ones */
export function useFirstSlice<T>(items: T[]) {
	const [count, setCount] = useState(itemsPerLoad);

	const hasMore = items.length > count;

	return {
		items: hasMore ? items.slice(0, count) : items,
		hasMore,
		onLoadMore: hasMore ? () => setCount(count + itemsPerLoad) : undefined,
	};
}
