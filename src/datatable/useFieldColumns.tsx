import type { DataTableColumn, DataTableSortStatus } from "mantine-datatable";
import { conditionOf } from "../core/filters";
import { readPath } from "../core/path";
import { FieldFilter, TextDisplay, useFieldTypes } from "../shared/fieldTypes";
import { useFilterScope } from "../shared/filterScope";
import { ChecklistContext } from "../shared/filterShell";
import type { ViewControls } from "../shared/viewState";

export type FieldColumn<Row> = string | ({ field: string } & Partial<DataTableColumn<Row>>) | DataTableColumn<Row>;

export function useFieldColumns<Row>(
	table: ViewControls["table"],
	entries: FieldColumn<Row>[],
	{
		storeColumnsKey,
	}: {
		/** Keeps the column layout in local storage under this key, where `ColumnsMenu` changes it */
		storeColumnsKey?: string;
	} = {},
) {
	const scope = useFilterScope();
	const fieldType = useFieldTypes();

	const directions = new Map<string, "asc" | "desc">();

	const columns = entries.map((entry): DataTableColumn<Row> => {
		if (typeof entry !== "string" && !("field" in entry)) return entry;

		const { field: name, ...own } = typeof entry === "string" ? { field: entry } : entry;
		const field = scope?.fields.find((candidate) => candidate.name === name);

		if (!field) return { accessor: name, ...own } as DataTableColumn<Row>;

		const type = fieldType(field.type);
		const Display = type?.display ?? TextDisplay;

		directions.set(name, type?.sortDirection ?? "asc");

		return {
			accessor: name,
			title: field.label,
			sortable: field.sortable,
			textAlign: type?.textAlign,
			render: (record) => <Display value={readPath(record as object, name)} field={field} />,
			filter: type && (
				<ChecklistContext value>
					<FieldFilter field={field} variant="field" />
				</ChecklistContext>
			),
			filtering: conditionOf(scope?.state.where, name) !== undefined,
			...own,
		} as DataTableColumn<Row>;
	});

	if (!("onSortStatusChange" in table.props)) return { ...table.props, columns, storeColumnsKey };

	const { onSortStatusChange } = table.props;

	return {
		...table.props,
		columns,
		storeColumnsKey,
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
