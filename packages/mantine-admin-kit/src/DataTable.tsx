import { RecordTable, type RecordTableColumn, type RecordTableProps, useDashboardRefresh } from "mantine-blocks";
import {
	type RaRecord,
	RecordContextProvider,
	useGetResourceLabel,
	useListContext,
	useTranslate,
	useTranslateLabel,
} from "ra-core";
import { Children, type ComponentType, isValidElement, type ReactNode } from "react";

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

/** A column of `DataTable`, which reads its props */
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
> & {
	/** Its columns, each a `DataTable.Col` */
	children?: ReactNode;
};

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function DataTable<RecordType extends RaRecord = any>({ children, ...props }: DataTableProps<RecordType>) {
	const { data, total, page, perPage, setPage, setPerPage, sort, setSort, isPending, resource, filterValues, refetch } =
		useListContext<RecordType>();
	const translate = useTranslate();
	const translateLabel = useTranslateLabel();
	const getResourceLabel = useGetResourceLabel();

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

	return (
		<RecordTable<RecordType>
			records={data ?? []}
			fetching={isPending}
			columns={columns}
			totalRecords={total ?? 0}
			page={page}
			onPageChange={setPage}
			recordsPerPage={perPage}
			onRecordsPerPageChange={setPerPage}
			recordsPerPageOptions={[10, 25, 50, 100]}
			sortStatus={{ columnAccessor: sort.field, direction: sort.order === "DESC" ? "desc" : "asc" }}
			onSortStatusChange={({ columnAccessor, direction }) =>
				setSort({ field: String(columnAccessor), order: direction === "desc" ? "DESC" : "ASC" })
			}
			recordsPerPageLabel={translate("ra.navigation.page_rows_per_page")}
			paginationText={({ from, to, totalRecords }) =>
				translate("ra.navigation.page_range_info", { offsetBegin: from, offsetEnd: to, total: totalRecords })
			}
			noRecordsText={translate(
				Object.keys(filterValues ?? {}).length > 0 ? "ra.navigation.no_filtered_results" : "ra.navigation.no_results",
				{ name: getResourceLabel(resource, 0) },
			)}
			{...props}
		/>
	);
}

DataTable.Col = DataTableCol;
