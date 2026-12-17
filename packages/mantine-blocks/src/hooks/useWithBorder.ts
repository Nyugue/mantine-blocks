import { createContext, use } from "react";

/** True inside a `Panel`'s body, which frames what it holds */
export const InPanelContext = createContext(false);

/** Whether a block draws its frame: the app's `withBorder`, or else none inside a `Panel`, which frames it already */
export function useWithBorder(withBorder: boolean | undefined) {
	const inPanel = use(InPanelContext);

	return withBorder ?? !inPanel;
}
