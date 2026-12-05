import { createContext, use } from "react";
import type { FilterState } from "./filterScope";

export interface ViewSort {
	field: string;
	direction: "asc" | "desc";
}

export interface ViewState extends FilterState {
	sort?: ViewSort;
	page: number;
	pageSize: number;
	/** The id of the saved view in use */
	view?: string;
}

export const defaultViewState: ViewState = { search: "", page: 1, pageSize: 10 };

export function viewControls(state: ViewState, update: (change: Partial<ViewState>) => void, reset: () => void) {
	const pagination = {
		page: state.page,
		onPageChange: (page: number) => update({ page }),
		recordsPerPage: state.pageSize,
		recordsPerPageOptions: [...new Set([10, 25, 50, state.pageSize])].sort((a, b) => a - b),
		onRecordsPerPageChange: (pageSize: number) => update({ pageSize, page: 1 }),
	};

	return {
		state,
		update,
		reset,
		scope: {
			value: { search: state.search, where: state.where },
			onChange: (filters: FilterState) => update({ search: filters.search, where: filters.where, page: 1 }),
		},
		table: {
			sort: state.sort,
			page: state.page,
			pageSize: state.pageSize,
			props: state.sort
				? {
						...pagination,
						sortStatus: { columnAccessor: state.sort.field, direction: state.sort.direction },
						onSortStatusChange: ({
							columnAccessor,
							direction,
						}: {
							columnAccessor: PropertyKey;
							direction: ViewSort["direction"];
						}) => update({ sort: { field: String(columnAccessor), direction }, page: 1 }),
					}
				: pagination,
		},
	};
}

export type ViewControls = ReturnType<typeof viewControls>;

export const ViewContext = createContext<ViewControls | null>(null);

export function useView() {
	const view = use(ViewContext);

	if (!view) throw new Error("useView needs a ViewScope or UrlViewScope around it");

	return view;
}
