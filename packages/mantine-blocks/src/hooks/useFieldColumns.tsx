import type { DataTableColumn, DataTableSortStatus } from "mantine-datatable";
import { use } from "react";
import { conditionOf, fieldLabel } from "../core/filters";
import type { FieldPath } from "../core/path";
import { displayColumn } from "../shared/fieldColumn";
import { FieldFilter, filterOf, useFieldTypes } from "../shared/fieldTypes";
import { useFilterScope } from "../shared/filterScope";
import { ChecklistContext } from "../shared/filterShell";
import { ViewContext, type ViewControls } from "../shared/viewState";

export type FieldColumn<Row> =
	| FieldPath<Row>
	| ({ field: FieldPath<Row> } & Partial<DataTableColumn<Row>>)
	| DataTableColumn<Row>;

/** @param entries Each a field's name, a field's name with column props of its own such as `{ field: "total", width: 120 }`, or a mantine-datatable column */
export function useFieldColumns<Row>(
	entries: FieldColumn<Row>[],
	{
		table: ownTable,
		storageKey,
	}: {
		/** The page, page size and sort, which the `ViewScope` around gives without it */
		table?: ViewControls["table"];
		/** Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` changes it */
		storageKey?: string;
	} = {},
) {
	const scope = useFilterScope();
	const fieldType = useFieldTypes();
	const table = ownTable ?? use(ViewContext)?.table;

	if (!table) {
		throw new Error("useFieldColumns needs a table, in its options or from a ViewScope");
	}

	const directions = new Map<string, "asc" | "desc">();

	const columns = entries.map((entry): DataTableColumn<Row> => {
		if (typeof entry !== "string" && !("field" in entry)) {
			return entry;
		}

		const { field: name, ...own } = typeof entry === "string" ? { field: entry } : entry;
		const field = scope?.fields.find((candidate) => candidate.name === name);

		if (!field) {
			return { accessor: name, ...own } as DataTableColumn<Row>;
		}

		const type = fieldType(field.type);

		directions.set(name, type?.sortDirection ?? "asc");

		return {
			accessor: name,
			title: fieldLabel(field),
			sortable: field.sortable,
			...displayColumn<Row>(field, type),
			filter: filterOf(field, type) && (
				<ChecklistContext value>
					<FieldFilter field={field} variant="field" />
				</ChecklistContext>
			),
			filtering: conditionOf(scope?.state.where, name) !== undefined,
			...own,
		} as DataTableColumn<Row>;
	});

	if (!("onSortStatusChange" in table.props)) {
		return {
			...table.props,
			/** mantine-datatable's columns, with each field's title, cell, alignment and filter */
			columns,
			/** The key the layout is kept under, which `RecordTable` and `ColumnsMenu` read */
			storageKey,
		};
	}

	const { onSortStatusChange } = table.props;

	return {
		...table.props,
		columns,
		storageKey,
		onSortStatusChange: (status: DataTableSortStatus<Row>) => {
			const accessor = String(status.columnAccessor);

			onSortStatusChange(
				accessor === table.sort?.field
					? status
					: { ...status, direction: directions.get(accessor) ?? status.direction },
			);
		},
	};
}
