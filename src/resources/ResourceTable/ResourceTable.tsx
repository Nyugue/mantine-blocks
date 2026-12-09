import { type Factory, genericFactory, Stack, useProps } from "@mantine/core";
import { type ReactNode, type Ref, use } from "react";
import { AsyncState } from "../../components/AsyncState/AsyncState";
import { ColumnsMenu } from "../../components/ColumnsMenu/ColumnsMenu";
import { FilterBar, type FilterBarProps } from "../../components/FilterBar/FilterBar";
import { RecordTable, type RecordTableProps, type RowAction } from "../../components/RecordTable/RecordTable";
import { SavedViews, type SavedViewsProps } from "../../components/SavedViews/SavedViews";
import { SelectionBar } from "../../components/SelectionBar/SelectionBar";
import { ViewScope, type ViewScopeProps } from "../../components/ViewScope/ViewScope";
import { type FieldColumn, useFieldColumns } from "../../datatable/useFieldColumns";
import { type RecordSelection, useRecordSelection } from "../../hooks/useRecordSelection";
import type { RecordId } from "../../shared/resources";
import { useNotify } from "../../shared/stores";
import { ViewContext } from "../../shared/viewState";
import { actionsOf, useActionAccess } from "../resourceActions";
import { useRefetch } from "../resourceData";
import { type UseResourceTableResult, useResourceTable } from "../useResourceTable";

/** What a table's toolbar and bulk actions work with */
export interface ResourceTableControls<Row> {
	/** The columns and their stored layout, for `ColumnsMenu` and `ExportDialog` */
	dataTable: ReturnType<typeof useFieldColumns<Row>>;
	/** The selected rows, for `ExportDialog`, `BulkEditor` and actions of your own */
	selection: RecordSelection<Row>;
	/** How many records match, once loaded */
	total: number | undefined;
	/** A filter state as the condition the resource's `data` gets, such as a selection's `matching` */
	whereOf: UseResourceTableResult<Row>["whereOf"];
	/** Every record that matches a filter state, for `ExportDialog` */
	fetchMatching: UseResourceTableResult<Row>["fetchMatching"];
}

type ViewsProps = Omit<SavedViewsProps, "view" | "dataTable">;

export type ResourceTableProps<Row = unknown> = Omit<RecordTableProps<Row>, "columns" | "resource" | "rowActions"> & {
	/** Names of the resource's `actions`, or a function from a record to its buttons, as for `RecordTable` */
	rowActions?: string[] | RecordTableProps<Row>["rowActions"];
	/** The name the resource is registered under. Inside a `ViewScope`, its records match the scope's filters, sort and page. Without one, the table holds a scope of its own over the resource's fields, with a `FilterBar` above it. @default the scope's resource */
	resource?: string;
	/** The filters, sort and page size its own scope starts with */
	defaultView?: ViewScopeProps["defaultValue"];
	/** Keeps its own scope in the URL under this name @default the resource's name */
	urlKey?: string;
	/** `false` leaves the `FilterBar` out above a table that holds its own scope @default true */
	withFilterBar?: boolean;
	/** Props of that `FilterBar`, such as `searchPlaceholder`. With `columnsKey`, the bar ends with a `ColumnsMenu`. */
	filterBarProps?: FilterBarProps;
	/** Tabs of saved views above that `FilterBar`: a key, which keeps them in the preferences, or `SavedViews`' props for views the app's backend keeps */
	savedViews?: string | ViewsProps;
	/** Shown at the end of that `FilterBar`, such as the count or an `ExportDialog`, as nodes or a function of the table's controls */
	toolbar?: ReactNode | ((controls: ResourceTableControls<Row>) => ReactNode);
	/** Lets rows be selected, and shows these actions in a `SelectionBar` once some are, such as a `BulkEditor` */
	selectionActions?: (controls: ResourceTableControls<Row>) => ReactNode;
	/** Names of the scope's fields, `{ field, ...column }` to change one of them, or columns of your own. The `id` column links each record to its resource's `show` page. */
	columns: FieldColumn<Row>[];
	/** Passed to the resource's `data` after its own `params`, such as an option for this list only */
	params?: Record<string, unknown>;
	/** @default "This didn't load" */
	errorTitle?: ReactNode;
	/** @default "Retry" */
	retryLabel?: string;
};

export type ResourceTableFactory = Factory<{
	props: ResourceTableProps;
	ref: HTMLTableElement;
	signature: <Row>(props: ResourceTableProps<Row> & { ref?: Ref<HTMLTableElement> }) => React.JSX.Element;
}>;

const noNames: string[] = [];
// biome-ignore lint/suspicious/noExplicitAny: an empty page of any resource
const noRecords: any[] = [];

const defaultProps = {
	withFilterBar: true,
} satisfies Partial<ResourceTableProps>;

export const ResourceTable = genericFactory<ResourceTableFactory>(<Row,>(_props: ResourceTableProps<Row>) => {
	"use memo";

	const { defaultView, urlKey, withFilterBar, ...others } = useProps("ResourceTable", defaultProps, _props);
	const scoped = use(ViewContext) !== null;

	if (scoped) return <ScopedTable<Row> {...others} />;

	return (
		<ViewScope resource={others.resource} defaultValue={defaultView} urlKey={urlKey}>
			<ScopedTable<Row> {...others} withFilterBar={withFilterBar} />
		</ViewScope>
	);
});

function ScopedTable<Row>({
	resource,
	columns,
	params,
	rowActions,
	columnsKey,
	errorTitle,
	retryLabel,
	withFilterBar,
	filterBarProps,
	savedViews,
	toolbar,
	selectionActions,
	...others
}: Omit<ResourceTableProps<Row>, "defaultView" | "urlKey">) {
	"use memo";

	const records = useResourceTable<Row>({ resource, params });
	const { show } = records.resource;
	const linked = columns.map((entry): FieldColumn<Row> => {
		const column = typeof entry === "string" ? { field: entry } : entry;

		if (!show || !("field" in column) || column.field !== "id") return entry;

		const link = { href: (record: Row) => show(String((record as { id: RecordId }).id), record) };

		return Object.assign(link, column);
	});
	const table = useFieldColumns<Row>(linked, { columnsKey });
	const selection = useRecordSelection<Row>({ records: records.records, total: records.total });
	const controls: ResourceTableControls<Row> = {
		dataTable: table,
		selection,
		total: records.total,
		whereOf: records.whereOf,
		fetchMatching: records.fetchMatching,
	};
	const refetch = useRefetch();
	const notify = useNotify();
	const names = Array.isArray(rowActions) ? rowActions : noNames;
	const accessTo = useActionAccess(records.resource, names, names.length > 0 ? records.records : noRecords);

	const refetchAfter = (action: RowAction): RowAction =>
		action.run
			? {
					...action,
					run: async (values) => {
						await action.run?.(values);
						await refetch([records.resource.name]);
					},
				}
			: action;

	const content = (
		<AsyncState
			error={records.query.error}
			onRetry={() => void records.query.refetch()}
			errorTitle={errorTitle}
			retryLabel={retryLabel}
		>
			<RecordTable<Row>
				{...records.props}
				{...table}
				{...(selectionActions && selection.props)}
				{...(others as object)}
				rowActions={
					rowActions &&
					((record) =>
						Array.isArray(rowActions)
							? actionsOf(records.resource, rowActions, record, refetch, accessTo, notify)
							: rowActions(record).map((action) => action && refetchAfter(action)))
				}
			/>
		</AsyncState>
	);

	const selectionBar = selectionActions && (
		<SelectionBar selection={selection}>{selectionActions(controls)}</SelectionBar>
	);

	if (!withFilterBar)
		return (
			<>
				{content}
				{selectionBar}
			</>
		);

	return (
		<Stack gap="md">
			{savedViews && (
				<SavedViews dataTable={table} {...(typeof savedViews === "string" ? { storageKey: savedViews } : savedViews)} />
			)}
			<FilterBar {...filterBarProps}>
				{typeof toolbar === "function" ? toolbar(controls) : toolbar}
				{columnsKey && <ColumnsMenu dataTable={table} />}
			</FilterBar>
			{content}
			{selectionBar}
		</Stack>
	);
}

ResourceTable.displayName = "mantine-blocks/ResourceTable";
