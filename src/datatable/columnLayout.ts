import { type DataTableColumn, humanize } from "mantine-datatable";
import { usePreference } from "../shared/stores";

export interface ColumnLayout {
	order: string[];
	hidden: string[];
}

export const columnTitle = (column: DataTableColumn<never>) =>
	typeof column.title === "string" ? column.title : humanize(String(column.accessor));

/** The order and visibility of a table's columns, kept in the preferences under `columnsKey`. Without a key, it's the columns as given. */
export function useColumnLayout<Row = never>({
	columns,
	columnsKey,
}: {
	columns: DataTableColumn<Row>[];
	columnsKey?: string;
}) {
	const [stored, setStored, reset] = usePreference<ColumnLayout | undefined>(
		columnsKey === undefined ? undefined : `columns:${columnsKey}`,
		undefined,
	);

	const accessors = columns.map((column) => String(column.accessor));
	const layout = columnsKey === undefined ? undefined : stored;
	const columnsOrder = layout
		? [
				...layout.order.filter((accessor) => accessors.includes(accessor)),
				...accessors.filter((accessor) => !layout.order.includes(accessor)),
			]
		: accessors;
	const hidden = layout
		? layout.hidden.filter((accessor) => accessors.includes(accessor))
		: columns.filter((column) => column.defaultToggle === false).map((column) => String(column.accessor));

	const apply = (next: ColumnLayout) => {
		if (columnsKey !== undefined) setStored(next);
	};

	return {
		columnsOrder,
		hidden,
		/** The columns in their order, the hidden ones marked `hidden` */
		effectiveColumns: columnsOrder.flatMap((accessor) => {
			const column = columns.find((candidate) => String(candidate.accessor) === accessor);

			return column ? [{ ...column, hidden: column.hidden || hidden.includes(accessor) }] : [];
		}),
		setColumnsOrder: (order: string[]) => apply({ order, hidden }),
		toggle: (accessor: string) =>
			apply({
				order: columnsOrder,
				hidden: hidden.includes(accessor) ? hidden.filter((other) => other !== accessor) : [...hidden, accessor],
			}),
		apply,
		reset,
	};
}
