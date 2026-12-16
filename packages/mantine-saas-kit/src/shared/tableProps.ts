import type { RecordTableColumn, RecordTableProps } from "mantine-blocks";

export type TableBlockProps<Row> = Omit<RecordTableProps<Row>, "columns" | "records" | "rowActions" | "idAccessor"> & {
	/** Columns after the table's own, as `RecordTable` takes them */
	extraColumns?: RecordTableColumn<Row>[];
	/** A row's buttons after the table's own, as `RecordTable` takes them */
	rowActions?: RecordTableProps<Row>["rowActions"];
};
