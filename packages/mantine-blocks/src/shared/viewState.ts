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

export const defaultViewState: ViewState = {
	search: "",
	where: undefined,
	sort: undefined,
	page: 1,
	pageSize: 10,
	view: undefined,
};

export function viewControls(state: ViewState, update: (change: Partial<ViewState>) => void, reset: () => void) {
	const pagination = {
		/** The current page, from 1 */
		page: state.page,
		/** Moves to another page */
		onPageChange: (page: number) => update({ page }),
		/** The page size */
		recordsPerPage: state.pageSize,
		/** 10, 25, 50 and the scope's page size */
		recordsPerPageOptions: [...new Set([10, 25, 50, state.pageSize])].sort((a, b) => a - b),
		/** Changes the page size, and goes back to the first page */
		onRecordsPerPageChange: (pageSize: number) => update({ pageSize, page: 1 }),
	};

	return {
		/** The search, filters, sort, page and page size */
		state,
		/** Changes part of the state, such as `{ pageSize: 50, page: 1 }` */
		update,
		/** Goes back to the scope's `defaultValue` */
		reset,
		/** `value` and `onChange` for a `FilterScope` */
		scope: {
			value: { search: state.search, where: state.where },
			onChange: (filters: FilterState) => update({ search: filters.search, where: filters.where, page: 1 }),
		},
		/** The sort, page and page size, for a query of your own, and `props` to spread on mantine-datatable's `DataTable` */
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

	if (!view) {
		throw new Error("useView needs a ViewScope around it");
	}

	return view;
}
