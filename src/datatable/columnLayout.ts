import { type DataTableColumn, humanize, useDataTableColumns } from "mantine-datatable";

export interface ColumnLayout {
	order: string[];
	hidden: string[];
}

export const columnTitle = (column: DataTableColumn<never>) =>
	typeof column.title === "string" ? column.title : humanize(String(column.accessor));

export function useColumnLayout({
	columns,
	storeColumnsKey,
}: {
	columns: DataTableColumn<never>[];
	storeColumnsKey?: string;
}) {
	const layout = useDataTableColumns({ key: storeColumnsKey, columns });

	return {
		...layout,
		hidden: layout.columnsToggle.filter((item) => !item.toggled).map((item) => item.accessor),
		apply: ({ order, hidden }: ColumnLayout) => {
			layout.setColumnsOrder(order);
			layout.setColumnsToggle(
				layout.columnsToggle.map((item) => ({ ...item, toggled: !hidden.includes(item.accessor) })),
			);
		},
		reset: () => {
			layout.resetColumnsOrder();
			layout.resetColumnsToggle();
		},
	};
}
