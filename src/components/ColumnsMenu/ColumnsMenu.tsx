import {
	Box,
	Button,
	type ButtonProps,
	Checkbox,
	Divider,
	type Factory,
	factory,
	Group,
	Popover,
	Stack,
	UnstyledButton,
	useProps,
	VisuallyHidden,
} from "@mantine/core";
import { IconColumns3, IconGripVertical } from "@tabler/icons-react";
import { type DataTableColumn, humanize, useDataTableColumns } from "mantine-datatable";
import { type ReactNode, useId, useState } from "react";
import { flushSync } from "react-dom";

export interface ColumnsMenuProps extends Omit<ButtonProps, "children"> {
	/** From `useFieldColumns`, or any `DataTable` props with `columns` and the `storeColumnsKey` the layout is kept under */
	dataTable: { columns: DataTableColumn<never>[]; storeColumnsKey?: string };
	/** @default "Columns" */
	label?: ReactNode;
	/** Shown once the layout differs from the default @default "Reset columns" */
	resetLabel?: ReactNode;
	/** Accessible name of a column's drag handle @default (column) => `Move ${column}` */
	moveLabel?: (column: string) => string;
	/** How to use the drag handles, for screen readers @default "Drag, or press the up and down arrow keys" */
	moveHint?: string;
	/** Announced after a move @default (column, position, count) => `${column} moved to position ${position} of ${count}` */
	movedLabel?: (column: string, position: number, count: number) => string;
}

export type ColumnsMenuFactory = Factory<{
	props: ColumnsMenuProps;
	ref: HTMLButtonElement;
}>;

const defaultProps = {
	label: "Columns",
	resetLabel: "Reset columns",
	moveLabel: (column: string) => `Move ${column}`,
	moveHint: "Drag, or press the up and down arrow keys",
	movedLabel: (column: string, position: number, count: number) =>
		`${column} moved to position ${position} of ${count}`,
} satisfies Partial<ColumnsMenuProps>;

export const ColumnsMenu = factory<ColumnsMenuFactory>((_props) => {
	"use memo";

	const { dataTable, label, resetLabel, moveLabel, moveHint, movedLabel, ...others } = useProps(
		"ColumnsMenu",
		defaultProps,
		_props,
	);

	const { columns, storeColumnsKey } = dataTable;
	const layout = useDataTableColumns({ key: storeColumnsKey, columns });

	const [dragged, setDragged] = useState<string | null>(null);
	const [over, setOver] = useState<string | null>(null);
	const [announcement, setAnnouncement] = useState("");
	const hintId = useId();

	const byAccessor = new Map(columns.map((column) => [String(column.accessor), column]));
	const toggled = new Map(layout.columnsToggle.map((item) => [item.accessor, item.toggled]));
	const visible = (accessor: string) => toggled.get(accessor) ?? true;

	const items = layout.columnsOrder.flatMap((accessor) => {
		const column = byAccessor.get(accessor);

		return column && !column.hidden
			? [{ accessor, column, title: typeof column.title === "string" ? column.title : humanize(accessor) }]
			: [];
	});
	const movable = items.filter(({ column }) => column.draggable !== false).map(({ accessor }) => accessor);
	const lastVisible = items.filter(({ accessor }) => visible(accessor)).length === 1;

	const isDefault =
		layout.columnsOrder.join() === columns.map((column) => String(column.accessor)).join() &&
		columns.every((column) => visible(String(column.accessor)) === (column.defaultToggle ?? true));

	const toggle = (accessor: string) =>
		layout.setColumnsToggle(
			layout.columnsToggle.map((item) => (item.accessor === accessor ? { ...item, toggled: !item.toggled } : item)),
		);

	const move = (accessor: string, target: string, title: string) => {
		const moved = movable.filter((candidate) => candidate !== accessor);
		moved.splice(movable.indexOf(target), 0, accessor);

		const slots = moved.values();
		const order = layout.columnsOrder.map((candidate) =>
			movable.includes(candidate) ? (slots.next().value ?? candidate) : candidate,
		);
		const listed = order.filter((candidate) => items.some((item) => item.accessor === candidate));

		layout.setColumnsOrder(order);
		setAnnouncement(movedLabel(title, listed.indexOf(accessor) + 1, listed.length));
	};

	const reset = () => {
		layout.resetColumnsOrder();
		layout.resetColumnsToggle();
	};

	return (
		<Popover position="bottom-end" shadow="md" trapFocus>
			<Popover.Target>
				<Button variant="default" size="xs" leftSection={<IconColumns3 size="1em" aria-hidden />} {...others}>
					{label}
				</Button>
			</Popover.Target>

			<Popover.Dropdown p="xs">
				<VisuallyHidden id={hintId}>{moveHint}</VisuallyHidden>
				<VisuallyHidden aria-live="polite">{announcement}</VisuallyHidden>

				<Stack gap={2}>
					{items.map(({ accessor, column, title }) => {
						const canMove = movable.includes(accessor);
						const shown = visible(accessor);

						return (
							<Group
								key={accessor}
								gap="xs"
								wrap="nowrap"
								p={4}
								bdrs="sm"
								bg={over === accessor && dragged !== accessor ? "var(--mantine-color-default-hover)" : undefined}
								opacity={dragged === accessor ? 0.5 : undefined}
								draggable={canMove}
								onDragStart={(event) => {
									event.dataTransfer.effectAllowed = "move";
									event.dataTransfer.setData("text/plain", accessor);
									setDragged(accessor);
								}}
								onDragOver={(event) => {
									if (!dragged || !canMove) return;

									event.preventDefault();
									setOver(accessor);
								}}
								onDragLeave={() => setOver((current) => (current === accessor ? null : current))}
								onDrop={(event) => {
									event.preventDefault();

									const source = items.find((item) => item.accessor === dragged);
									if (source && source.accessor !== accessor) move(source.accessor, accessor, source.title);
								}}
								onDragEnd={() => {
									setDragged(null);
									setOver(null);
								}}
							>
								{canMove ? (
									<UnstyledButton
										aria-label={moveLabel(title)}
										aria-describedby={hintId}
										c="dimmed"
										display="flex"
										style={{ cursor: "grab" }}
										onKeyDown={(event) => {
											if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;

											event.preventDefault();

											const target = movable[movable.indexOf(accessor) + (event.key === "ArrowUp" ? -1 : 1)];
											if (!target) return;

											const handle = event.currentTarget;
											flushSync(() => move(accessor, target, title));
											handle.focus();
										}}
									>
										<IconGripVertical size={16} aria-hidden />
									</UnstyledButton>
								) : (
									<Box w={16} />
								)}

								<Checkbox
									label={column.title ?? title}
									checked={shown}
									disabled={column.toggleable === false || (lastVisible && shown)}
									onChange={() => toggle(accessor)}
								/>
							</Group>
						);
					})}
				</Stack>

				{!isDefault && (
					<>
						<Divider my="xs" />
						<Button variant="subtle" size="xs" onClick={reset}>
							{resetLabel}
						</Button>
					</>
				)}
			</Popover.Dropdown>
		</Popover>
	);
});

ColumnsMenu.displayName = "mantine-blocks/ColumnsMenu";
