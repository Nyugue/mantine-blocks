import { useState } from "react";
import { type FilterState, useFilters } from "../shared/filterScope";

export type SelectionTarget<Row> = { records: Row[] } | { matching: FilterState };

interface Selection<Row> {
	records: Row[];
	allSelected: boolean;
	filters: string;
}

export function useRecordSelection<Row>({
	records,
	total,
	idAccessor = "id",
}: {
	/** The records on screen */
	records: Row[];
	/** How many records match */
	total?: number;
	/** @default "id" */
	idAccessor?: string;
}) {
	const { search, where } = useFilters();
	const filters = JSON.stringify([search, where]);

	const [stored, setStored] = useState<Selection<Row>>({ records: [], allSelected: false, filters });
	const selection = stored.filters === filters ? stored : { records: [], allSelected: false, filters };

	const idOf = (record: Row) => (record as Record<string, unknown>)[idAccessor];
	const selected = new Set(selection.records.map(idOf));
	const pageSelected = records.length > 0 && records.every((record) => selected.has(idOf(record)));

	return {
		props: {
			selectedRecords: selection.allSelected ? records : selection.records,
			onSelectedRecordsChange: (next: Row[]) => setStored({ records: next, allSelected: false, filters }),
		},
		count: selection.allSelected ? (total ?? selection.records.length) : selection.records.length,
		total,
		allSelected: selection.allSelected,
		canSelectAll: !selection.allSelected && pageSelected && (total ?? 0) > selection.records.length,
		target: (selection.allSelected
			? { matching: { search, where } }
			: { records: selection.records }) as SelectionTarget<Row>,
		selectAll: () => setStored({ ...selection, allSelected: true }),
		clear: () => setStored({ records: [], allSelected: false, filters }),
	};
}

export type RecordSelection<Row = unknown> = ReturnType<typeof useRecordSelection<Row>>;
