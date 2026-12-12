import { createParser, parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useMemo, useState } from "react";
import { filtersFromUrl, filtersParser, filtersToUrl } from "../shared/filterParams";
import { defaultViewState, type ViewSort, type ViewState, viewControls } from "../shared/viewState";

const sortParser = createParser<ViewSort>({
	parse: (text) => (text ? { field: text.replace(/^-/, ""), direction: text.startsWith("-") ? "desc" : "asc" } : null),
	serialize: ({ field, direction }) => `${direction === "desc" ? "-" : ""}${field}`,
});

const sameSort = (first: ViewSort | undefined, second: ViewSort | undefined) =>
	first?.field === second?.field && first?.direction === second?.direction;

export function useUrlViewState(urlKey: string, defaultValue: Partial<ViewState> = {}) {
	const [defaults] = useState<ViewState>(() => ({ ...defaultViewState, ...defaultValue }));

	const [params, setParams] = useQueryStates(
		{
			where: filtersParser,
			search: parseAsString,
			sort: sortParser,
			page: parseAsInteger,
			size: parseAsInteger,
			view: parseAsString,
		},
		{
			history: "replace",
			urlKeys: {
				where: urlKey,
				search: `${urlKey}.search`,
				sort: `${urlKey}.sort`,
				page: `${urlKey}.page`,
				size: `${urlKey}.size`,
				view: `${urlKey}.view`,
			},
		},
	);

	return useMemo(() => {
		const state: ViewState = {
			...filtersFromUrl(params.where, params.search, defaults),
			sort: params.sort ?? defaults.sort,
			page: params.page ?? 1,
			pageSize: params.size ?? defaults.pageSize,
			view: params.view ?? undefined,
		};

		return viewControls(
			state,
			(change) => {
				const next = { ...state, ...change };

				setParams({
					...filtersToUrl(next, defaults),
					sort: next.sort && !sameSort(next.sort, defaults.sort) ? next.sort : null,
					page: next.page > 1 ? next.page : null,
					size: next.pageSize !== defaults.pageSize ? next.pageSize : null,
					view: next.view ?? null,
				});
			},
			() => setParams(null),
		);
	}, [params, setParams, defaults]);
}
