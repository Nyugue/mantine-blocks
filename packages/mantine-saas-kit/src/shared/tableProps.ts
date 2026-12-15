import type { RecordTableProps } from "mantine-blocks";

export type TableBlockProps<Row> = Omit<RecordTableProps<Row>, "columns" | "records" | "rowActions" | "idAccessor">;
