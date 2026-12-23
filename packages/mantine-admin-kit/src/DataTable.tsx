import {
	type BulkAction,
	ColumnsMenu,
	type ColumnsMenuProps,
	RecordTable,
	type RecordTableColumn,
	type RecordTableProps,
	SelectionBar,
	type SelectionBarProps,
	useDashboardRefresh,
} from "mantine-blocks";
import {
	InfinitePaginationContext,
	type RaRecord,
	RecordContextProvider,
	useListContext,
	useTranslate,
	useTranslateLabel,
} from "ra-core";
import { Children, type ComponentType, createContext, isValidElement, type ReactNode, use } from "react";
import { createPortal } from "react-dom";
import { useBulkDeleteAction } from "./bulkActions";
import { useResourceName } from "./defineResource";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export type DataTableColProps<RecordType extends RaRecord = any> = Omit<
	RecordTableColumn<RecordType>,
	"accessor" | "title" | "render" | "sortable"
> & {
	/** The field it shows, or a dot path such as `"customer.name"` */
	source?: string;
	/** @default `resources.<resource>.fields.<source>` from the i18nProvider, else the source in words */
	label?: string;
	/** What a cell shows, from its record */
	render?: (record: RecordType) => ReactNode;
	/** A field component, which gets `source` and finds the record in its context */
	field?: ComponentType<{ source?: string }>;
	/** Keeps the list from sorting by it */
	disableSort?: boolean;
	/** What a cell shows, with its record in context */
	children?: ReactNode;
};

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function DataTableCol<RecordType extends RaRecord = any>(_props: DataTableColProps<RecordType>) {
	return null;
}

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export type DataTableProps<RecordType extends RaRecord = any> = Omit<
	RecordTableProps<RecordType>,
	| "columns"
	| "records"
	| "fetching"
	| "totalRecords"
	| "page"
	| "onPageChange"
	| "recordsPerPage"
	| "onRecordsPerPageChange"
	| "sortStatus"
	| "onSortStatusChange"
	| "selectedRecords"
	| "onSelectedRecordsChange"
> & {
	/** Its columns, each a `DataTable.Col` */
	children?: ReactNode;
	/** The actions of the bar that opens when rows are selected, as `SelectionBar` takes them @default Delete, unless given `bulkActionButtons` */
	bulkActions?: (BulkAction | false | null | undefined)[];
	/** More buttons of that bar, after `bulkActions`, or `false` for rows without checkboxes */
	bulkActionButtons?: ReactNode | false;
};

export const ListStorageKeyContext = createContext<string | undefined>(undefined);

/** Where a list's filter bar holds the Columns menu of the table below it, which knows the columns */
export const ColumnsSlotContext = createContext<{
	slot: HTMLElement | null;
	setSlot: (slot: HTMLElement | null) => void;
} | null>(null);

const selectAllLimit = 250;
const smallestPage = 10;
const pageSizes = [smallestPage, 25, 50, 100];

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function DataTable<RecordType extends RaRecord = any>({
	children,
	bulkActions,
	bulkActionButtons,
	...props
}: DataTableProps<RecordType>) {
	const {
		data,
		total,
		page,
		perPage,
		setPage,
		setPerPage,
		sort,
		setSort,
		isPending,
		isPlaceholderData,
		hasNextPage,
		resource,
		filterValues,
		refetch,
		selectedIds,
		onSelect,
	} = useListContext<RecordType>();
	const infinite = use(InfinitePaginationContext);
	const translate = useTranslate();
	const translateLabel = useTranslateLabel();
	const resourceName = useResourceName();
	const storageKey = use(ListStorageKeyContext);
	const columnsSlot = use(ColumnsSlotContext)?.slot;

	useDashboardRefresh(refetch);

	const columns = Children.toArray(children)
		.filter(isValidElement<DataTableColProps<RecordType>>)
		.map(
			({ props: { source, label, render, field: Field, disableSort, children: content, ...column } }, index) =>
				({
					...column,
					accessor: source ?? `column-${index}`,
					title: translateLabel({ label, source, resource }),
					sortable: source !== undefined && !disableSort,
					...((render || Field || content) && {
						render: (record: RecordType) =>
							render ? (
								render(record)
							) : (
								<RecordContextProvider value={record}>
									{Field ? <Field source={source} /> : content}
								</RecordContextProvider>
							),
					}),
				}) as RecordTableColumn<RecordType>,
		);

	const records = data ?? [];
	const partial = total === undefined && hasNextPage;
	const known = total ?? (page - 1) * perPage + records.length + (partial ? 1 : 0);

	return (
		<>
			<RecordTable<RecordType>
				records={records}
				fetching={isPending || isPlaceholderData}
				columns={columns}
				storageKey={storageKey}
				{...(infinite && {
					hasMore: infinite.hasNextPage,
					onLoadMore: () => infinite.fetchNextPage(),
					loadMoreLabel: translate("mantine-admin-kit.navigation.load_more", { _: "Load more" }),
					loadingLabel: translate("ra.page.loading"),
				})}
				{...(!infinite &&
					known > Math.min(perPage, smallestPage) && {
						totalRecords: known,
						page,
						onPageChange: setPage,
						recordsPerPage: perPage,
						onRecordsPerPageChange: setPerPage,
						recordsPerPageOptions: [...new Set([...pageSizes, perPage])].toSorted((a, b) => a - b),
						recordsPerPageLabel: translate("ra.navigation.page_rows_per_page"),
						paginationText: ({ from, to, totalRecords }: { from: number; to: number; totalRecords: number }) =>
							translate(partial ? "ra.navigation.partial_page_range_info" : "ra.navigation.page_range_info", {
								offsetBegin: from,
								offsetEnd: to,
								total: totalRecords,
							}),
					})}
				sortStatus={{ columnAccessor: sort.field, direction: sort.order === "DESC" ? "desc" : "asc" }}
				onSortStatusChange={({ columnAccessor, direction }) =>
					setSort({ field: String(columnAccessor), order: direction === "desc" ? "DESC" : "ASC" })
				}
				noRecordsText={
					Object.keys(filterValues ?? {}).length > 0
						? translate("mantine-admin-kit.navigation.no_filtered_results", {
								name: resourceName(resource, 0),
								_: "No %{name} match these filters",
							})
						: translate("mantine-admin-kit.navigation.no_results", {
								name: resourceName(resource, 0),
								_: "No %{name} yet",
							})
				}
				{...(bulkActionButtons !== false && {
					selectedRecords: selectedIds.map(
						(id) => records.find((record) => record.id === id) ?? ({ id } as RecordType),
					),
					onSelectedRecordsChange: (selected: RecordType[]) => onSelect(selected.map(({ id }) => id)),
					allRecordsSelectionCheckboxProps: { "aria-label": translate("ra.action.select_all") },
					getRecordSelectionCheckboxProps: () => ({ "aria-label": translate("ra.action.select_row") }),
				})}
				{...props}
			/>
			{bulkActionButtons !== false &&
				(bulkActions === undefined && bulkActionButtons === undefined ? (
					<BulkDeleteBar />
				) : (
					<DataTableSelectionBar actions={bulkActions}>{bulkActionButtons}</DataTableSelectionBar>
				))}
			{columnsSlot &&
				storageKey &&
				createPortal(
					<ColumnsMenu
						dataTable={{ columns: columns as ColumnsMenuProps["dataTable"]["columns"], storageKey }}
						label={translate("ra.action.select_columns")}
						resetLabel={translate("mantine-admin-kit.columns.reset", { _: "Reset columns" })}
						searchPlaceholder={translate("ra.action.search_columns")}
						nothingFoundLabel={translate("mantine-admin-kit.columns.nothing_found", { _: "No column matches" })}
						moveLabel={(column) => translate("mantine-admin-kit.columns.move", { column, _: "Move %{column}" })}
						moveHint={translate("mantine-admin-kit.columns.move_hint", {
							_: "Drag, or press the up and down arrow keys",
						})}
						movedLabel={(column, position, count) =>
							translate("mantine-admin-kit.columns.moved", {
								column,
								position,
								count,
								_: "%{column} moved to position %{position} of %{count}",
							})
						}
					/>,
					columnsSlot,
				)}
		</>
	);
}

function DataTableSelectionBar({ actions, children }: Pick<SelectionBarProps, "actions" | "children">) {
	const { data, total, selectedIds, onSelectAll, onUnselectItems } = useListContext();
	const translate = useTranslate();
	const records = data ?? [];
	const pageSelected = records.length > 0 && records.every(({ id }) => selectedIds.includes(id));

	return (
		<SelectionBar
			selection={{
				count: selectedIds.length,
				total,
				canSelectAll: pageSelected && selectedIds.length < Math.min(total ?? 0, selectAllLimit),
				selectAll: () => onSelectAll({ limit: selectAllLimit }),
				clear: () => onUnselectItems(),
			}}
			countLabel={(count) => translate("ra.action.bulk_actions", { smart_count: count })}
			selectAllLabel={() => translate("ra.action.select_all_button")}
			clearLabel={translate("ra.action.unselect")}
			actions={actions}
			errorMessage={translate("ra.notification.http_error")}
		>
			{children}
		</SelectionBar>
	);
}

function BulkDeleteBar() {
	const actions = useBulkDeleteAction();

	// Without the right to delete there is nothing to offer
	return actions.length > 0 ? <DataTableSelectionBar actions={actions} /> : null;
}

DataTable.Col = DataTableCol;
