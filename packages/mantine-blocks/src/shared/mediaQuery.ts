import { useSyncExternalStore } from "react";

/** Whether the screen matches the query, read during render on the client and false on the server */
export function useMediaMatch(query: string) {
	return useSyncExternalStore(
		(notify) => {
			const list = window.matchMedia(query);

			list.addEventListener("change", notify);

			return () => list.removeEventListener("change", notify);
		},
		() => window.matchMedia(query).matches,
		() => false,
	);
}
