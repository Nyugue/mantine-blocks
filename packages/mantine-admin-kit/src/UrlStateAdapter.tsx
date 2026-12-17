import { unstable_createAdapterProvider as createAdapterProvider, renderQueryString } from "nuqs/adapters/custom";
import { useLocation, useNavigate } from "ra-core";
import { type ReactNode, useMemo } from "react";

function useRouterAdapter() {
	const location = useLocation();

	const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);

	const navigate = useNavigate();

	return {
		searchParams,
		updateUrl: (search: URLSearchParams, { history }: { history: "push" | "replace" }) =>
			navigate(
				{ pathname: location.pathname, search: renderQueryString(search), hash: location.hash },
				{ replace: history === "replace" },
			),
	};
}

const RouterAdapter = createAdapterProvider(useRouterAdapter);

/** Keeps the blocks' URL state, such as a dashboard's `urlKey`, in the address through whichever router ra-core runs on */
export function UrlStateAdapter({ children }: { children: ReactNode }) {
	return <RouterAdapter>{children}</RouterAdapter>;
}
