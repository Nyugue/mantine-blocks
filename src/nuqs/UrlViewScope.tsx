import { ViewScope, type ViewScopeProps } from "../components/ViewScope/ViewScope.js";
import { useUrlViewState } from "./useUrlViewState.js";

export interface UrlViewScopeProps extends Omit<ViewScopeProps, "value" | "onChange"> {
	/** Names its URL parameters, such as `issues` for `?issues.sort=-createdAt` */
	urlKey: string;
}

export function UrlViewScope({ urlKey, defaultValue, ...others }: UrlViewScopeProps) {
	const view = useUrlViewState(urlKey, defaultValue);

	return <ViewScope {...others} defaultValue={defaultValue} value={view.state} onChange={view.update} />;
}
