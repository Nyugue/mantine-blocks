import {
	Alert,
	Box,
	type BoxProps,
	type ElementProps,
	type Factory,
	Group,
	genericFactory,
	Paper,
	type StylesApiProps,
	Text,
	useProps,
	useStyles,
	VisuallyHidden,
} from "@mantine/core";
import { type KeyboardEvent, type ReactNode, useEffect, useId, useOptimistic, useRef, useState } from "react";
import { formatNumber } from "../../core/format";
import { useShortcutScope } from "../../hooks/useShortcut";
import { useAsyncAction } from "../../shared/asyncAction";
import { useFormatSettings } from "../../theme/BlocksProvider";
import classes from "./KanbanBoard.module.css";

export interface KanbanColumn<Column extends string | number = string> {
	value: Column;
	label: string;
	/** How many items it holds, when `items` has only some of them @default the items in it */
	count?: number;
	/** Shows the count against this limit, in the danger tone once it's over */
	wipLimit?: number;
}

export type KanbanBoardStylesNames = "root" | "columns" | "column" | "header" | "cards" | "card";

export interface KanbanBoardProps<Item = unknown, Column extends string | number = string>
	extends BoxProps,
		StylesApiProps<KanbanBoardFactory>,
		ElementProps<"div"> {
	/** In order, left to right */
	columns: KanbanColumn<Column>[];
	/** In the order each column lists them */
	items: Item[];
	/** @default (item) => item.id */
	itemKey?: (item: Item) => string | number;
	columnOf: (item: Item) => Column;
	renderCard: (item: Item) => ReactNode;
	/** The columns a card in each column can move to. A column it leaves out can't move its cards. @default any column to any other */
	moves?: Partial<Record<Column, Column[]>>;
	/** Runs when a card is dropped on another column or moved with the arrow keys. The card shows in its new column while it runs, and goes back and shows the error if it throws. */
	onMove: (item: Item, to: Column) => unknown;
	/** Runs on a click on a card, or Enter, such as to open it */
	onCardClick?: (item: Item) => void;
	/** How to move a card, for screen readers @default "Drag, or press the left and right arrow keys" */
	moveHint?: string;
	/** Announced after a move with the keyboard @default (column) => `Moved to ${column}` */
	movedLabel?: (column: string) => string;
	/** @default "Move the card to the next column" */
	nextLabel?: string;
	/** @default "Move the card to the previous column" */
	previousLabel?: string;
	/** Groups the arrow keys in the shortcuts dialog @default "Board" */
	shortcutsGroup?: string;
	/** Shown when `onMove` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type KanbanBoardFactory = Factory<{
	props: KanbanBoardProps;
	ref: HTMLDivElement;
	stylesNames: KanbanBoardStylesNames;
	signature: <Item, Column extends string | number = string>(
		props: KanbanBoardProps<Item, Column>,
	) => React.JSX.Element;
}>;

const defaultProps = {
	moveHint: "Drag, or press the left and right arrow keys",
	movedLabel: (column: string) => `Moved to ${column}`,
	nextLabel: "Move the card to the next column",
	previousLabel: "Move the card to the previous column",
	shortcutsGroup: "Board",
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<KanbanBoardProps>;

const idOf = (item: unknown) => (item as { id: string | number }).id;

const noMoves = new Map<string | number, never>();

export const KanbanBoard = genericFactory<KanbanBoardFactory>(
	<Item, Column extends string | number = string>(_props: KanbanBoardProps<Item, Column>) => {
		"use memo";

		const props = useProps("KanbanBoard", defaultProps, _props);
		const {
			columns,
			items,
			itemKey = idOf,
			columnOf,
			renderCard,
			moves,
			onMove,
			onCardClick,
			moveHint,
			movedLabel,
			nextLabel,
			previousLabel,
			shortcutsGroup,
			errorMessage,
			className,
			style,
			classNames,
			styles,
			unstyled,
			attributes,
			vars,
			...others
		} = props;

		const getStyles = useStyles<KanbanBoardFactory>({
			name: "KanbanBoard",
			classes,
			props: props as unknown as KanbanBoardProps,
			className,
			style,
			classNames,
			styles,
			unstyled,
			attributes,
			vars,
		});

		const [moved, addMove] = useOptimistic<Map<string | number, Column>, { key: string | number; to: Column }>(
			noMoves,
			(current, { key, to }) => new Map(current).set(key, to),
		);
		const [dragged, setDragged] = useState<string | number | null>(null);
		const [over, setOver] = useState<Column | null>(null);
		const [announcement, setAnnouncement] = useState("");

		const id = useId();
		const refocus = useRef<string | number | null>(null);

		const [{ locale }] = useFormatSettings();
		const cardId = (key: string | number) => `${id}-${key}`;

		const { failure, run, clearFailure } = useAsyncAction(errorMessage);

		useEffect(() => {
			if (refocus.current === null) {
				return;
			}

			document.getElementById(cardId(refocus.current))?.focus();
			refocus.current = null;
		});

		const columnOfCard = (item: Item) => moved.get(itemKey(item)) ?? columnOf(item);

		const canMove = (from: Column, to: Column) =>
			from !== to && (moves === undefined || (moves[from]?.includes(to) ?? false));

		const cards = new Map<Column, Item[]>();

		for (const item of items) {
			const column = columnOfCard(item);
			const list = cards.get(column);

			if (list) {
				list.push(item);
			} else {
				cards.set(column, [item]);
			}
		}

		const draggedItem = items.find((item) => itemKey(item) === dragged);
		const draggedFrom = draggedItem && columnOfCard(draggedItem);

		const move = (item: Item, to: Column) =>
			run(async () => {
				addMove({ key: itemKey(item), to });
				await onMove(item, to);
			});

		const step = (event: globalThis.KeyboardEvent, direction: 1 | -1) => {
			const key = (event.target as HTMLElement).closest<HTMLElement>("[data-card]")?.dataset.card;
			const item = items.find((candidate) => String(itemKey(candidate)) === key);

			if (!item) {
				return;
			}

			const from = columnOfCard(item);
			const index = columns.findIndex((column) => column.value === from);
			const ahead = direction === 1 ? columns.slice(index + 1) : columns.slice(0, index).reverse();
			const target = ahead.find((column) => canMove(from, column.value));

			if (!target) {
				return;
			}

			refocus.current = itemKey(item);
			setAnnouncement(movedLabel(target.label));
			move(item, target.value);
		};

		const handleKeys = useShortcutScope(
			[
				{ keys: "ArrowRight", description: nextLabel, handler: (event) => step(event, 1) },
				{ keys: "ArrowLeft", description: previousLabel, handler: (event) => step(event, -1) },
			],
			{ group: shortcutsGroup },
		);

		const stopDragging = () => {
			setDragged(null);
			setOver(null);
		};

		const format = (value: number) => formatNumber(value, { locale });

		return (
			<Box {...getStyles("root")} {...others}>
				<VisuallyHidden id={`${id}-hint`}>{moveHint}</VisuallyHidden>
				<VisuallyHidden aria-live="polite">{announcement}</VisuallyHidden>

				{failure && (
					<Alert color="danger" variant="light" withCloseButton onClose={clearFailure}>
						{failure}
					</Alert>
				)}

				<div {...getStyles("columns")}>
					{columns.map((column) => {
						const list = cards.get(column.value) ?? [];
						const count = column.count ?? list.length;
						const overLimit = column.wipLimit !== undefined && count > column.wipLimit;
						const droppable = draggedFrom !== undefined && canMove(draggedFrom, column.value);

						return (
							<Box
								key={column.value}
								component="section"
								aria-label={column.label}
								data-over={(droppable && over === column.value) || undefined}
								data-disabled={(draggedFrom !== undefined && draggedFrom !== column.value && !droppable) || undefined}
								onDragOver={(event) => {
									if (!droppable) {
										return;
									}

									event.preventDefault();
									event.dataTransfer.dropEffect = "move";
									setOver(column.value);
								}}
								onDragLeave={(event) => {
									if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
										setOver(null);
									}
								}}
								onDrop={(event) => {
									event.preventDefault();

									if (draggedItem && droppable) {
										move(draggedItem, column.value);
									}

									stopDragging();
								}}
								{...getStyles("column")}
							>
								<Group justify="space-between" gap="xs" wrap="nowrap" {...getStyles("header")}>
									<Text size="sm" fw={600} truncate>
										{column.label}
									</Text>
									<Text size="xs" c={overLimit ? "danger" : "dimmed"} fw={overLimit ? 600 : undefined}>
										{column.wipLimit === undefined ? format(count) : `${format(count)} / ${format(column.wipLimit)}`}
									</Text>
								</Group>

								<div {...getStyles("cards")}>
									{list.map((item) => {
										const key = itemKey(item);

										return (
											<Paper
												key={key}
												id={cardId(key)}
												withBorder
												p="sm"
												tabIndex={0}
												draggable
												role={onCardClick ? "button" : undefined}
												aria-describedby={`${id}-hint`}
												aria-keyshortcuts="ArrowLeft ArrowRight"
												aria-busy={moved.has(key) || undefined}
												data-card={key}
												data-dragging={dragged === key || undefined}
												data-pending={moved.has(key) || undefined}
												onClick={() => onCardClick?.(item)}
												onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
													if (event.key === "Enter" && event.target === event.currentTarget) {
														onCardClick?.(item);
													} else {
														handleKeys(event);
													}
												}}
												onDragStart={(event) => {
													event.dataTransfer.effectAllowed = "move";
													event.dataTransfer.setData("text/plain", String(key));
													setDragged(key);
												}}
												onDragEnd={stopDragging}
												{...getStyles("card")}
											>
												{renderCard(item)}
											</Paper>
										);
									})}
								</div>
							</Box>
						);
					})}
				</div>
			</Box>
		);
	},
);

KanbanBoard.displayName = "mantine-blocks/KanbanBoard";
KanbanBoard.classes = classes;
