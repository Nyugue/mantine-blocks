import { Center, Checkbox, Select, Table, Text, Tooltip, VisuallyHidden } from "@mantine/core";
import { IconLock } from "@tabler/icons-react";
import { byGroup, emptyValue, Locked } from "mantine-blocks";
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import classes from "./CheckMatrix.module.css";

type Styles = { className: string; style: CSSProperties };

interface Item {
	value: string;
	label: string;
	disabledReason?: ReactNode;
}

interface Row extends Item {
	group?: string;
	description?: ReactNode;
}

const header = (item: Item) =>
	item.disabledReason ? <Locked label={item.label} reason={item.disabledReason} /> : item.label;

export function GroupedRows<R extends { group?: string }>({
	rows,
	span,
	groupStyles,
	renderGroupCells,
	children,
}: {
	rows: R[];
	span: number;
	groupStyles: Styles;
	/** Cells after the group's name, such as a control over all its rows */
	renderGroupCells?: (group: string, rows: R[]) => ReactNode;
	children: (row: R) => ReactNode;
}) {
	return byGroup(rows).map(([group, items]) => (
		<Table.Tbody key={group ?? ""}>
			{group && (
				<Table.Tr {...groupStyles}>
					<Table.Th colSpan={renderGroupCells ? 1 : span} scope="rowgroup">
						<span className={classes.groupName}>{group}</span>
					</Table.Th>
					{renderGroupCells?.(group, items)}
				</Table.Tr>
			)}
			{items.map(children)}
		</Table.Tbody>
	));
}

/** All the columns side by side, the same scrolling sideways in a box of its own, or one column at a time, picked from a select */
type MatrixLayout = "all" | "scroll" | "one";

const labelWidth = 11;
const columnWidth = 5;

const layoutFor = (width: number, columns: number, pickable: boolean): MatrixLayout => {
	if (width === 0 || width >= labelWidth + columns * columnWidth) {
		return "all";
	}

	return pickable && width < labelWidth + 4 * columnWidth ? "one" : "scroll";
};

/** Measures the container in rem, as the columns' widths are */
function useMatrixLayout(columns: number, pickable: boolean) {
	const [width, setWidth] = useState(0);

	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const element = ref.current;

		if (!element) {
			return;
		}

		const observer = new ResizeObserver(([entry]) => {
			const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

			setWidth(entry ? entry.contentRect.width / rem : 0);
		});

		observer.observe(element);

		return () => observer.disconnect();
	}, []);

	return { ref, layout: layoutFor(width, columns, pickable) };
}

const stickyOffset = "var(--app-frame-sticky-top, 0rem)";

interface CheckMatrixProps<R extends Row, C extends Item> {
	rows: R[];
	columns: C[];
	rowsLabel: ReactNode;
	/** Labels the select that shows one column at a time in a narrow container, which otherwise scrolls sideways */
	columnLabel?: string;
	readOnly?: boolean;
	saving?: string;
	checked: (row: R, column: C) => boolean;
	onToggle: (row: R, column: C) => void;
	/** Adds a checkbox per column to each group's row, which ticks or clears the group's rows */
	onToggleGroup?: (rows: R[], column: C, checked: boolean) => void;
	groupCheckboxLabel?: (group: string, column: C) => string;
	shown?: (row: R, column: C) => boolean;
	unavailableLabel?: string;
	checkboxLabel: (row: R, column: C) => string;
	/** Keeps the header row in view while the rows scroll under it @default true */
	stickyHeader?: boolean;
	getStyles: (selector: "table" | "group" | "label" | "description") => Styles;
}

export function CheckMatrix<R extends Row, C extends Item>({
	rows,
	columns,
	rowsLabel,
	columnLabel,
	readOnly,
	saving,
	checked,
	onToggle,
	onToggleGroup,
	groupCheckboxLabel,
	shown = () => true,
	unavailableLabel,
	checkboxLabel,
	stickyHeader = true,
	getStyles,
}: CheckMatrixProps<R, C>) {
	const [pickedColumn, setPickedColumn] = useState<string | null>(null);

	const reasonId = useId();

	const { ref, layout } = useMatrixLayout(columns.length, columnLabel !== undefined);

	const firstOpen = columns.find((column) => !column.disabledReason) ?? columns[0];
	const picked = columns.find((column) => column.value === pickedColumn) ?? firstOpen;
	const visibleColumns = layout === "one" && picked ? [picked] : columns;
	const longest = Math.max(...columns.map(({ label }) => label.length));
	const anyLocked = columns.some((column) => column.disabledReason);
	const locked = (row: R, column: C) => readOnly || Boolean(row.disabledReason || column.disabledReason);

	const columnHeader = (column: C) => {
		if (layout !== "one") {
			return <Center>{header(column)}</Center>;
		}

		return (
			<>
				<Select
					aria-label={columnLabel}
					aria-describedby={column.disabledReason ? reasonId : undefined}
					data={columns.map(({ value, label }) => ({ value, label }))}
					value={column.value}
					onChange={setPickedColumn}
					allowDeselect={false}
					// eslint-disable-next-line blocks/no-local-design -- as wide as its longest option, as `RowSelect` is
					w={`calc(min(${longest}ch + ${anyLocked ? 4.25 : 2.5}rem, 50cqi))`}
					comboboxProps={{ width: "max-content", position: "bottom-end" }}
					leftSection={
						column.disabledReason && (
							<Tooltip label={column.disabledReason} withArrow>
								<IconLock size="1em" aria-hidden />
							</Tooltip>
						)
					}
					leftSectionPointerEvents="all"
				/>
				{column.disabledReason && <VisuallyHidden id={reasonId}>{column.disabledReason}</VisuallyHidden>}
			</>
		);
	};

	const groupCells =
		onToggleGroup &&
		((group: string, groupRows: R[]) =>
			visibleColumns.map((column) => {
				const open = groupRows.filter((row) => !locked(row, column) && shown(row, column));
				const ticked = open.filter((row) => checked(row, column)).length;

				return (
					<Table.Td key={column.value}>
						{open.length > 0 && (
							<Center>
								<Checkbox
									aria-label={groupCheckboxLabel?.(group, column)}
									checked={ticked === open.length}
									indeterminate={ticked > 0 && ticked < open.length}
									onChange={() => onToggleGroup(open, column, ticked < open.length)}
								/>
							</Center>
						)}
					</Table.Td>
				);
			}));

	const table = (
		<Table
			stickyHeader={stickyHeader}
			stickyHeaderOffset={layout === "scroll" ? 0 : stickyOffset}
			mod={{ layout }}
			{...getStyles("table")}
		>
			<Table.Thead>
				<Table.Tr>
					<Table.Th {...getStyles("label")}>{rowsLabel}</Table.Th>
					{visibleColumns.map((column) => (
						<Table.Th key={column.value} ta="center">
							{columnHeader(column)}
						</Table.Th>
					))}
				</Table.Tr>
			</Table.Thead>
			<GroupedRows
				rows={rows}
				span={visibleColumns.length + 1}
				groupStyles={getStyles("group")}
				renderGroupCells={groupCells}
			>
				{(row) => (
					<Table.Tr key={row.value}>
						<Table.Th scope="row" fw="normal" {...getStyles("label")}>
							{header(row)}
							{row.description && (
								<Text size="detail" c="dimmed" {...getStyles("description")}>
									{row.description}
								</Text>
							)}
						</Table.Th>
						{visibleColumns.map((column) => {
							const pending = saving !== undefined && saving === cellKey(row.value, column.value);

							return (
								<Table.Td key={column.value}>
									<Center>
										{shown(row, column) ? (
											<Checkbox
												aria-label={checkboxLabel(row, column)}
												aria-busy={pending || undefined}
												mod={{ pending }}
												checked={checked(row, column)}
												disabled={locked(row, column)}
												readOnly={saving !== undefined}
												onChange={() => onToggle(row, column)}
											/>
										) : (
											<Text c="dimmed">
												<span aria-hidden>{emptyValue}</span>
												{unavailableLabel && <VisuallyHidden>{unavailableLabel}</VisuallyHidden>}
											</Text>
										)}
									</Center>
								</Table.Td>
							);
						})}
					</Table.Tr>
				)}
			</GroupedRows>
		</Table>
	);

	return (
		<div ref={ref} className={classes.matrix}>
			{layout === "scroll" ? (
				<Table.ScrollContainer
					type="native"
					// eslint-disable-next-line blocks/no-local-design -- each column keeps its width, and the matrix scrolls sideways past them
					minWidth={`${labelWidth + columns.length * columnWidth}rem`}
					// eslint-disable-next-line blocks/no-local-design -- a matrix taller than the window scrolls in it, so its header and labels stay in view
					maxHeight="75dvh"
				>
					{table}
				</Table.ScrollContainer>
			) : (
				table
			)}
		</div>
	);
}

export const cellKey = (row: string, column: string) => JSON.stringify([row, column]);

export const toggleIn = (value: Record<string, string[]>, key: string, item: string) => {
	const items = value[key] ?? [];

	return { ...value, [key]: items.includes(item) ? items.filter((candidate) => candidate !== item) : [...items, item] };
};
