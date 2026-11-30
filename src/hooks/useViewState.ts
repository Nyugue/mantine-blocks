import { useCallback, useMemo, useState } from "react";
import { type ViewState, viewControls } from "../shared/viewState";

export function useViewState(defaultValue: Partial<ViewState> = {}) {
	const [state, setState] = useState<ViewState>(() => ({ search: "", page: 1, pageSize: 10, ...defaultValue }));

	const update = useCallback((change: Partial<ViewState>) => setState((current) => ({ ...current, ...change })), []);

	return useMemo(() => viewControls(state, update), [state, update]);
}
