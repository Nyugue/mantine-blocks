import { useCallback, useMemo, useState } from "react";
import { defaultViewState, type ViewState, viewControls } from "../shared/viewState";

export function useViewState(defaultValue: Partial<ViewState> = {}) {
	const [initial] = useState<ViewState>(() => ({ ...defaultViewState, ...defaultValue }));
	const [state, setState] = useState(initial);

	const update = useCallback((change: Partial<ViewState>) => setState((current) => ({ ...current, ...change })), []);

	return useMemo(() => viewControls(state, update, () => setState(initial)), [state, update, initial]);
}
