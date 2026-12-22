import {
	Box,
	Checkbox,
	Collapse,
	Group,
	LoadingOverlay,
	Pagination,
	Paper,
	Select,
	Skeleton,
	Text,
} from "@mantine/core";
import { IconSortAscending, IconSortDescending } from "@tabler/icons-react";
import { type DataTableColumn, type DataTableSortStatus, getValueAtPath } from "mantine-datatable";
import { Fragment, type MouseEvent, type ReactNode, type Ref, useState } from "react";
import type { RecordId } from "../../shared/record";
import classes from "./RecordTable.module.css";

// What the cards read of mantine-datatable's props
export interface CardsTableProps<Row> {
	fetching?: boolean;
	page?: number;
	onPageChange?: (page: number) => void;
	totalRecords?: number;
	recordsPerPage?: number;
	getPaginationControlProps?: (control: "first" | "last" | "previous" | "next") => Record<string, unknown>;
	sortStatus?: DataTableSortStatus<Row>;
	onSortStatusChange?: (status: DataTableSortStatus<Row>) => void;
	selectedRecords?: Row[];
	onSelectedRecordsChange?: (records: Row[]) => void;
	isRecordSelectable?: (record: Row, index: number) => boolean;
	selectionCheckboxProps?: object;
	getRecordSelectionCheckboxProps?: (record: Row, index: number) => object;
	rowExpansion?: {
		expandable?: (row: { record: Row; index: number }) => boolean;
		expanded?: { recordIds: unknown[]; onRecordIdsChange?: (ids: unknown[]) => void };
		content: (row: { record: Row; index: number; collapse: () => void }) => ReactNode;
	};
	emptyState?: ReactNode;
	className?: string;
}

interface RecordCardsProps<Row> {
	table: CardsTableProps<Row>;
	columns: DataTableColumn<Row>[];
	/** The column that heads each card @default the first with a title in words */
	headingAccessor?: string;
	records: Row[];
	idOf: (record: Row) => RecordId;
	cellOf: (column: DataTableColumn<Row>, record: Row, index: number) => ReactNode;
	actionsOf: (record: Row) => ReactNode;
	renderCard?: (record: Row) => ReactNode;
	/** Heads a group before its first card */
	groupHeader?: (record: Row, index: number) => ReactNode;
	/** Leaves a card out, in a folded group */
	hidden?: (record: Row) => boolean;
	noRecordsText: ReactNode;
	sortLabel: string;
	onRowClick?: (click: { record: Row; index: number; event: MouseEvent }) => void;
	/** Measures the cards, to switch back to the table once they're wide enough */
	rootRef?: Ref<HTMLDivElement>;
}

const placeholders = [0, 1, 2];

// A card leaves out the fields its record holds empty, as Linear's rows leave out unset properties
const holdsEmpty = <Row,>(record: Row, column: DataTableColumn<Row>) => {
	const value = getValueAtPath(record, String(column.accessor));

	return value === null || value === "" || (Array.isArray(value) && value.length === 0);
};

const paginationControlProps = (control: string) => {
	if (control === "previous") {
		return { "aria-label": "Previous page" };
	}

	if (control === "next") {
		return { "aria-label": "Next page" };
	}

	return {};
};

export const interactive =
	"a, button, input, select, textarea, label, [role='button'], [role='combobox'], [role='switch']";

export function RecordCards<Row>({
	table,
	columns,
	headingAccessor,
	records,
	idOf,
	cellOf,
	actionsOf,
	renderCard,
	groupHeader,
	hidden,
	noRecordsText,
	sortLabel,
	onRowClick,
	rootRef,
}: RecordCardsProps<Row>) {
	const [opened, setOpened] = useState<unknown[]>([]);

	const {
		fetching,
		page,
		onPageChange,
		totalRecords,
		recordsPerPage,
		getPaginationControlProps = paginationControlProps,
		sortStatus,
		onSortStatusChange,
		selectedRecords = [],
		onSelectedRecordsChange,
		isRecordSelectable,
		selectionCheckboxProps,
		getRecordSelectionCheckboxProps,
		rowExpansion,
		emptyState,
		className,
	} = table;

	const shown = columns.filter((column) => !column.hidden);
	// A column without a title in words holds a control, which sits beside the card's actions
	const titled = shown.filter((column) => typeof column.title === "string");
	const heading = titled.find((column) => column.accessor === headingAccessor) ?? titled[0];
	const fields = titled.filter((column) => column !== heading);
	const controls = shown.filter((column) => typeof column.title !== "string");
	const sortable = titled.filter((column) => column.sortable);
	const pages = totalRecords && recordsPerPage ? Math.ceil(totalRecords / recordsPerPage) : 0;
	const selected = new Set(selectedRecords.map(idOf));
	const expanded = rowExpansion?.expanded?.recordIds ?? opened;

	const sort = (accessor: string) => {
		const column = sortable.find((candidate) => String(candidate.accessor) === accessor);
		const same = sortStatus !== undefined && String(sortStatus.columnAccessor) === accessor;
		const reversed = sortStatus?.direction === "asc" ? "desc" : "asc";

		onSortStatusChange?.({
			sortKey: column?.sortKey,
			columnAccessor: accessor,
			direction: same ? reversed : (sortStatus?.direction ?? "asc"),
		});
	};

	const sortSelect = onSortStatusChange && sortable.length > 0 && (
		<Select
			label={sortLabel}
			data={sortable.map((column) => ({ value: String(column.accessor), label: String(column.title) }))}
			value={sortStatus ? String(sortStatus.columnAccessor) : null}
			allowDeselect={false}
			leftSection={
				sortStatus?.direction === "desc" ? (
					<IconSortDescending size="1em" aria-hidden />
				) : (
					<IconSortAscending size="1em" aria-hidden />
				)
			}
			onOptionSubmit={sort}
			wrapperProps={{ "data-report-hidden": true }}
			className={classes.sort}
			mb="xs"
		/>
	);

	const toggle = (id: unknown) => {
		const next = expanded.includes(id) ? expanded.filter((other) => other !== id) : [...expanded, id];

		setOpened(next);
		rowExpansion?.expanded?.onRecordIdsChange?.(next);
	};

	if (fetching && records.length === 0) {
		return (
			<Box ref={rootRef} className={className} aria-busy>
				<div className={classes.cards}>
					{placeholders.map((row) => (
						<Paper key={row} withBorder p="sm">
							<Skeleton height="1em" radius="xl" width={`${55 - row * 10}%`} />
							<Skeleton height="1em" radius="xl" width={`${70 + row * 8}%`} mt="sm" />
							<Skeleton height="1em" radius="xl" width="45%" mt="xs" />
						</Paper>
					))}
				</div>
			</Box>
		);
	}

	if (records.length === 0) {
		return (
			<Paper
				ref={rootRef}
				withBorder
				className={className}
				// eslint-disable-next-line blocks/no-local-design -- as tall as the table's empty state, which mantine-datatable draws over a box of this height
				mih={200}
				display="flex"
				style={{ alignItems: "center" }}
			>
				{emptyState ?? (
					<Text c="dimmed" ta="center" flex={1}>
						{noRecordsText}
					</Text>
				)}
			</Paper>
		);
	}

	return (
		<Box ref={rootRef} className={className} pos="relative">
			<LoadingOverlay visible={Boolean(fetching)} />
			{sortSelect}
			<ul className={classes.cards}>
				{records.map((record, index) => {
					const id = idOf(record);
					const header = groupHeader?.(record, index);
					const expandable = rowExpansion && (rowExpansion.expandable?.({ record, index }) ?? true);
					const controlled = rowExpansion?.expanded !== undefined;

					const click = (event: MouseEvent) => {
						if ((event.target as Element).closest(interactive)) {
							return;
						}

						onRowClick?.({ record, index, event });

						if (expandable && !controlled) {
							toggle(id);
						}
					};

					return (
						<Fragment key={id}>
							{header && <li className={classes.cardGroup}>{header}</li>}
							{!hidden?.(record) && (
								<Paper
									component="li"
									withBorder
									p="sm"
									className={classes.card}
									mod={{ clickable: Boolean(onRowClick) || Boolean(expandable && !controlled) }}
									onClick={click}
								>
									<Group gap="sm" wrap="nowrap">
										{onSelectedRecordsChange && (
											// biome-ignore lint/a11y/noLabelWithoutControl: the Checkbox inside renders the input
											<label className={classes.cardSelect}>
												<Checkbox
													aria-label="Select record"
													checked={selected.has(id)}
													disabled={isRecordSelectable ? !isRecordSelectable(record, index) : false}
													onChange={(event) =>
														onSelectedRecordsChange(
															event.currentTarget.checked
																? [...selectedRecords, record]
																: selectedRecords.filter((other) => idOf(other) !== id),
														)
													}
													{...selectionCheckboxProps}
													{...getRecordSelectionCheckboxProps?.(record, index)}
												/>
											</label>
										)}
										<div className={classes.cardHeading}>
											{renderCard ? renderCard(record) : heading && cellOf(heading, record, index)}
										</div>
										{controls.map((column) => (
											<div key={String(column.accessor)}>{cellOf(column, record, index)}</div>
										))}
										{actionsOf(record)}
									</Group>

									{!renderCard && fields.length > 0 && (
										<dl className={classes.cardFields}>
											{fields
												.filter((column) => !holdsEmpty(record, column))
												.map((column) => (
													<div key={String(column.accessor)} className={classes.cardField}>
														<dt>{column.title}</dt>
														<dd>{cellOf(column, record, index)}</dd>
													</div>
												))}
										</dl>
									)}

									{expandable && (
										<Collapse expanded={expanded.includes(id)}>
											{rowExpansion.content({ record, index, collapse: () => toggle(id) })}
										</Collapse>
									)}
								</Paper>
							)}
						</Fragment>
					);
				})}
			</ul>

			{pages > 1 && page !== undefined && (
				<Group justify="center" mt="md">
					<Pagination total={pages} value={page} onChange={onPageChange} getControlProps={getPaginationControlProps} />
				</Group>
			)}
		</Box>
	);
}
