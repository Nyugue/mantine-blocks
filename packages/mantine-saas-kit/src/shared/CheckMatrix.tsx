import { Center, Checkbox, Table, Text, VisuallyHidden } from "@mantine/core";
import { byGroup, emptyValue, Locked } from "mantine-blocks";
import type { CSSProperties, ReactNode } from "react";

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
	children,
}: {
	rows: R[];
	span: number;
	groupStyles: Styles;
	children: (row: R) => ReactNode;
}) {
	return byGroup(rows).map(([group, items]) => (
		<Table.Tbody key={group ?? ""}>
			{group && (
				<Table.Tr {...groupStyles}>
					<Table.Th colSpan={span} scope="rowgroup">
						{group}
					</Table.Th>
				</Table.Tr>
			)}
			{items.map(children)}
		</Table.Tbody>
	));
}

interface CheckMatrixProps<R extends Row, C extends Item> {
	rows: R[];
	columns: C[];
	rowsLabel: ReactNode;
	readOnly?: boolean;
	saving?: string;
	checked: (row: R, column: C) => boolean;
	onToggle: (row: R, column: C) => void;
	shown?: (row: R, column: C) => boolean;
	unavailableLabel?: string;
	checkboxLabel: (row: R, column: C) => string;
	getStyles: (selector: "table" | "group" | "label" | "description") => Styles;
}

export function CheckMatrix<R extends Row, C extends Item>({
	rows,
	columns,
	rowsLabel,
	readOnly,
	saving,
	checked,
	onToggle,
	shown = () => true,
	unavailableLabel,
	checkboxLabel,
	getStyles,
}: CheckMatrixProps<R, C>) {
	return (
		<Table.ScrollContainer type="native" minWidth={`${11 + columns.length * 5}rem`}>
			<Table {...getStyles("table")}>
				<Table.Thead>
					<Table.Tr>
						<Table.Th {...getStyles("label")}>{rowsLabel}</Table.Th>
						{columns.map((column) => (
							<Table.Th key={column.value} ta="center">
								<Center>{header(column)}</Center>
							</Table.Th>
						))}
					</Table.Tr>
				</Table.Thead>
				<GroupedRows rows={rows} span={columns.length + 1} groupStyles={getStyles("group")}>
					{(row) => (
						<Table.Tr key={row.value}>
							<Table.Th scope="row" fw="normal" {...getStyles("label")}>
								{header(row)}
								{row.description && (
									<Text size="xs" c="dimmed" {...getStyles("description")}>
										{row.description}
									</Text>
								)}
							</Table.Th>
							{columns.map((column) => {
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
													disabled={readOnly || Boolean(row.disabledReason || column.disabledReason)}
													readOnly={saving !== undefined}
													onChange={() => onToggle(row, column)}
												/>
											) : (
												<Text size="sm" c="dimmed">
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
		</Table.ScrollContainer>
	);
}

export const cellKey = (row: string, column: string) => JSON.stringify([row, column]);

export const toggleIn = (value: Record<string, string[]>, key: string, item: string) => {
	const items = value[key] ?? [];

	return { ...value, [key]: items.includes(item) ? items.filter((candidate) => candidate !== item) : [...items, item] };
};
