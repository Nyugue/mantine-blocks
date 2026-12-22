import {
	Box,
	Button,
	type ButtonProps,
	type ButtonStylesNames,
	type ButtonVariant,
	Checkbox,
	Divider,
	type Factory,
	factory,
	Group,
	Popover,
	Stack,
	type StylesApiProps,
	Text,
	UnstyledButton,
	useProps,
	useResolvedStylesApi,
	useStyles,
	VisuallyHidden,
} from "@mantine/core";
import { IconColumns3, IconGripVertical } from "@tabler/icons-react";
import type { DataTableColumn } from "mantine-datatable";
import { type ReactNode, useId, useState } from "react";
import { flushSync } from "react-dom";
import { columnTitle, useColumnLayout } from "../../shared/columnLayout";
import { ListScrollArea, ListSearchInput, useListSearch } from "../../shared/longLists";

export type ColumnsMenuStylesNames = ButtonStylesNames | "list" | "item" | "handle" | "reset";

export interface ColumnsMenuProps
	extends Omit<ButtonProps, "children" | "classNames" | "styles" | "vars" | "unstyled" | "attributes">,
		StylesApiProps<ColumnsMenuFactory> {
	/** From `useFieldColumns`, or a table's `columns` and the `storageKey` its layout is kept under */
	dataTable: { columns: DataTableColumn<never>[]; storageKey?: string };
	/** @default "Columns" */
	label?: ReactNode;
	/** Shown once the layout differs from the default @default "Reset columns" */
	resetLabel?: string;
	/** Accessible name of a column's drag handle @default (column) => `Move ${column}` */
	moveLabel?: (column: string) => string;
	/** How to use the drag handles, for screen readers @default "Drag, or press the up and down arrow keys" */
	moveHint?: string;
	/** Announced after a move @default (column, position, count) => `${column} moved to position ${position} of ${count}` */
	movedLabel?: (column: string, position: number, count: number) => string;
	/** Placeholder and accessible name of the search over more than 7 columns @default "Search columns" */
	searchPlaceholder?: string;
	/** Shown when the search matches no column @default "No column matches" */
	nothingFoundLabel?: string;
}

export type ColumnsMenuFactory = Factory<{
	props: ColumnsMenuProps;
	ref: HTMLButtonElement;
	stylesNames: ColumnsMenuStylesNames;
	variant: ButtonVariant;
}>;

const defaultProps = {
	label: "Columns",
	resetLabel: "Reset columns",
	moveLabel: (column: string) => `Move ${column}`,
	moveHint: "Drag, or press the up and down arrow keys",
	movedLabel: (column: string, position: number, count: number) =>
		`${column} moved to position ${position} of ${count}`,
	searchPlaceholder: "Search columns",
	nothingFoundLabel: "No column matches",
} satisfies Partial<ColumnsMenuProps>;

export const ColumnsMenu = factory<ColumnsMenuFactory>((_props) => {
	"use memo";

	const props = useProps("ColumnsMenu", defaultProps, _props);
	const {
		dataTable,
		label,
		resetLabel,
		moveLabel,
		moveHint,
		movedLabel,
		searchPlaceholder,
		nothingFoundLabel,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<ColumnsMenuFactory>({
		name: "ColumnsMenu",
		classes: {},
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});
	const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<ColumnsMenuFactory>({
		classNames,
		styles,
		props: props,
	});

	const { columns } = dataTable;
	const [dragged, setDragged] = useState<string | null>(null);
	const [over, setOver] = useState<string | null>(null);
	const [announcement, setAnnouncement] = useState("");

	const hintId = useId();

	const layout = useColumnLayout(dataTable);

	const byAccessor = new Map(columns.map((column) => [String(column.accessor), column]));
	const visible = (accessor: string) => !layout.hidden.includes(accessor);

	const items = layout.columnsOrder.flatMap((accessor) => {
		const column = byAccessor.get(accessor);

		return column && !column.hidden ? [{ accessor, column, title: columnTitle(column) }] : [];
	});

	const movable = items.filter(({ column }) => column.draggable !== false).map(({ accessor }) => accessor);
	const lastVisible = items.filter(({ accessor }) => visible(accessor)).length === 1;

	const search = useListSearch(items, (item) => item.title);
	const unfiltered = search.matching.length === items.length;

	const isDefault =
		layout.columnsOrder.join() === columns.map((column) => String(column.accessor)).join() &&
		columns.every((column) => visible(String(column.accessor)) === (column.defaultToggle ?? true));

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

	return (
		<Popover position="bottom-end" shadow="md" trapFocus>
			<Popover.Target>
				<Button
					leftSection={<IconColumns3 size="1em" aria-hidden />}
					classNames={resolvedClassNames}
					styles={resolvedStyles}
					unstyled={unstyled}
					attributes={attributes}
					{...getStyles("root")}
					{...others}
				>
					{label}
				</Button>
			</Popover.Target>

			<Popover.Dropdown p="xs">
				<VisuallyHidden id={hintId}>{moveHint}</VisuallyHidden>
				<VisuallyHidden aria-live="polite">{announcement}</VisuallyHidden>

				{search.searchable && (
					<ListSearchInput label={searchPlaceholder} value={search.query} onChange={search.setQuery} mb="xs" />
				)}

				<ListScrollArea scrollable={search.searchable}>
					<Stack gap={0} {...getStyles("list")}>
						{search.matching.map(({ accessor, column, title }) => {
							const canMove = unfiltered && movable.includes(accessor);
							const shown = visible(accessor);

							return (
								<Group
									key={accessor}
									gap="xs"
									wrap="nowrap"
									p="calc(var(--mantine-spacing-xs) / 2)"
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
										if (!dragged || !canMove) {
											return;
										}

										event.preventDefault();
										setOver(accessor);
									}}
									onDragLeave={() => setOver((current) => (current === accessor ? null : current))}
									onDrop={(event) => {
										event.preventDefault();

										const source = items.find((item) => item.accessor === dragged);

										if (source && source.accessor !== accessor) {
											move(source.accessor, accessor, source.title);
										}
									}}
									onDragEnd={() => {
										setDragged(null);
										setOver(null);
									}}
									{...getStyles("item")}
								>
									{canMove ? (
										<UnstyledButton
											aria-label={moveLabel(title)}
											aria-describedby={hintId}
											c="dimmed"
											display="flex"
											{...getStyles("handle", { style: { cursor: "grab" } })}
											onKeyDown={(event) => {
												if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
													return;
												}

												event.preventDefault();

												const target = movable[movable.indexOf(accessor) + (event.key === "ArrowUp" ? -1 : 1)];

												if (!target) {
													return;
												}

												const handle = event.currentTarget;

												flushSync(() => move(accessor, target, title));
												handle.focus();
											}}
										>
											<IconGripVertical size="1em" aria-hidden />
										</UnstyledButton>
									) : (
										<Box w="1em" />
									)}

									<Checkbox
										label={column.title ?? title}
										checked={shown}
										disabled={column.toggleable === false || (lastVisible && shown)}
										onChange={() => layout.toggle(accessor)}
									/>
								</Group>
							);
						})}
					</Stack>
				</ListScrollArea>

				{search.matching.length === 0 && (
					<Text size="sm" c="dimmed" p="calc(var(--mantine-spacing-xs) / 2)">
						{nothingFoundLabel}
					</Text>
				)}

				{!isDefault && (
					<>
						<Divider my="xs" />
						<Button variant="subtle" onClick={layout.reset} {...getStyles("reset")}>
							{resetLabel}
						</Button>
					</>
				)}
			</Popover.Dropdown>
		</Popover>
	);
});

ColumnsMenu.displayName = "mantine-blocks/ColumnsMenu";
