import {
	ActionIcon,
	Anchor,
	DownloadTrigger,
	type DownloadTriggerData,
	type Factory,
	Group,
	genericFactory,
	getSpacing,
	type MantineBreakpoint,
	Menu,
	px,
	Skeleton,
	Table,
	Text,
	Tooltip,
	UnstyledButton,
	useMantineTheme,
	useMatches,
	useProps,
	VisuallyHidden,
} from "@mantine/core";
import { IconArrowUp, IconChevronDown, IconDots, IconSelector } from "@tabler/icons-react";
import clsx from "clsx";
import { DataTable, type DataTableColumn, type DataTableProps, getRecordId } from "mantine-datatable";
import { type KeyboardEvent, type MouseEvent, type ReactNode, type Ref, use, useId, useRef, useState } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { formatNumber } from "../../core/format";
import { readPath } from "../../core/path";
import { useRegisterActions } from "../../hooks/useActions";
import { InPanelContext } from "../../hooks/useWithBorder";
import { type Action, type ActionForm, asks, confirmProps } from "../../shared/actions";
import { useKeyedActions } from "../../shared/asyncAction";
import { useColumnLayout } from "../../shared/columnLayout";
import { displayColumn } from "../../shared/fieldColumn";
import { useFieldTypes } from "../../shared/fieldTypes";
import { useFilters } from "../../shared/filterScope";
import { LoadMore } from "../../shared/LoadMore";
import { linkRoot } from "../../shared/linkRoot";
import type { RecordId } from "../../shared/record";
import { type Undoable, useUndoable } from "../../shared/undo";
import { useBlocksSettings, useFormatSettings } from "../../theme/BlocksProvider";
import type { Tone } from "../../theme/createTheme";
import { type AsyncQuery, AsyncState } from "../AsyncState/AsyncState";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { PermissionGate } from "../PermissionGate/PermissionGate";
import { RecordDrawer } from "../RecordDrawer/RecordDrawer";
import { type CardsTableProps, interactive, RecordCards } from "./RecordCards";
import classes from "./RecordTable.module.css";
import { useTableWidth } from "./useTableWidth";

export type RecordTableColumn<Row> = DataTableColumn<Row> & {
	/** Shows each value as this field type does, such as "money" or "date". `render` replaces it. */
	type?: FieldDefinition["type"];
	/** The choices of an enum, which name its values */
	options?: FieldDefinition["options"];
	/** The resource a relation's records come from, for a field type that loads them, such as mantine-admin-kit's */
	resource?: string;
	/** A money column's currency, or how to read it from each record @default the one in `BlocksProvider` */
	currency?: string | ((record: Row) => string);
	/** Shows an enum's values as status badges, in the colours of `BlocksProvider`'s `statuses` under this name */
	statusNamespace?: string;
	/** Links each cell, through the provider's `linkComponent`. `undefined` leaves that record's cell plain. */
	href?: (record: Row) => string | undefined;
	/** Hides the column while the table is narrower than this breakpoint */
	visibleFrom?: MantineBreakpoint;
};

interface RowActionBase {
	/** In its tooltip, and its accessible name */
	label: string;
	icon: ReactNode;
	tone?: Tone;
	/** Disables it and shows why */
	disabledReason?: ReactNode;
}

/** A row's button, which runs `run`, opens `href` as a link or saves `download` as a file */
export type RowAction = RowActionBase &
	(
		| (ActionForm &
				Undoable & {
					/** Asks first, with this consequence, then runs */
					confirm?: ReactNode;
					href?: never;
					target?: never;
					download?: never;
					fileName?: never;
				})
		| {
				/** Opens it through the provider's `linkComponent` */
				href: string;
				/** Such as "_blank", to open the link in a new tab */
				target?: string;
				run?: never;
				confirm?: never;
				fields?: never;
				schema?: never;
				defaultValues?: never;
				download?: never;
				fileName?: never;
		  }
		| {
				/** Saves it through Mantine's `DownloadTrigger`: a `Blob`, a `File`, a string, or a function that fetches one */
				download: DownloadTriggerData;
				/** @default the name of the `File` it gets */
				fileName?: string;
				run?: never;
				confirm?: never;
				fields?: never;
				schema?: never;
				defaultValues?: never;
				href?: never;
				target?: never;
		  }
	);

export type RecordTableProps<Row = unknown> = Omit<DataTableProps<Row>, "columns" | "groups"> & {
	/** mantine-datatable's columns. A `type` such as "money" or "date" shows values as that field type does, with `options`, `resource`, `currency` and `statusNamespace` as on a field, unless `render` replaces it. `href` links each cell. */
	columns: RecordTableColumn<Row>[];
	/** A row's buttons, each `{ label, icon, tone, run, confirm, fields, undo, doneMessage, href, target, download, fileName, disabledReason }`. `run` may be async, `confirm` asks first with that consequence, and `fields` ask for values, which `run` gets. `undo` runs at once and offers to undo instead. `download` saves a file, or what a function fetches. Their column shows while a row has one, and stays in view when the table scrolls sideways. Right-clicking a row opens them as a menu, and the command palette lists those of the row last focused. */
	rowActions?: (record: Row) => (RowAction | false | null | undefined)[];
	/** How many actions a row shows as buttons. When a row on the page has more, or the table shows cards, every row shows one menu of all its actions. @default 3 */
	inlineRowActions?: number;
	/** Accessible name of the actions column @default "Actions" */
	actionsLabel?: string;
	/** Accessible name of the button that opens a row's menu @default "More actions" */
	moreActionsLabel?: string;
	/** The button of the notification that offers to undo an action with `undo` @default "Undo" */
	undoLabel?: string;
	/** Shown when an action throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
	/** Shown in place of `noRecordsText` while the `FilterScope` around it has filters @default "Nothing matches these filters" */
	noMatchText?: string;
	/** Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them */
	storageKey?: string;
	/** Opens a record in a `RecordDrawer` with this as its body, from its row or its first column, which becomes a button. The drawer's arrows step through the table's records. */
	renderDetails?: (record: Row) => ReactNode;
	/** Heads the drawer @default the first column's value */
	detailsTitle?: (record: Row) => ReactNode;
	/** Lists the records as cards while the table is narrower than this breakpoint, as its columns hide: the first column heads each card and the others follow as labelled values, with the table's selection, sort, actions, details, expansion and pages. `false` keeps the table. @default "xs" */
	cardBreakpoint?: MantineBreakpoint | false;
	/** Labels the select above the cards that sorts them by a sortable column, or reverses the sort when picked again @default "Sort by" */
	sortLabel?: string;
	/** A card's content, in place of its columns */
	renderCard?: (record: Row) => ReactNode;
	/** Groups the page's records by this column's values, under a header with their count that folds them: an enum's in the order of its `options`, others in the order they come */
	groupBy?: string;
	/** More records come after these, loaded by `onLoadMore` in place of pages */
	hasMore?: boolean;
	/** Loads the next records when the end of the table scrolls into view, or from its button. It may be async, and shows the error if it throws. Without it or pages, the table draws its records 50 at a time as they scroll into view. */
	onLoadMore?: () => unknown;
	/** @default "Load more" */
	loadMoreLabel?: string;
	/** @default "Loading" */
	loadingLabel?: string;
	/** Loads the records from this query, such as a TanStack Query result: its `data` when `records` isn't given, placeholder rows while it fetches the first ones, then its error with a retry button */
	query?: AsyncQuery<Row[]> & { isFetching?: boolean };
};

export type RecordTableFactory = Factory<{
	props: RecordTableProps;
	ref: HTMLTableElement;
	signature: <Row>(props: RecordTableProps<Row> & { ref?: Ref<HTMLTableElement> }) => React.JSX.Element;
}>;

const defaultProps = {
	defaultColumnProps: { noWrap: true },
	withRowBorders: false,
	highlightOnHover: true,
	horizontalSpacing: "sm",
	// eslint-disable-next-line blocks/no-local-design -- a row's checkbox fits the table's compact rows
	selectionCheckboxProps: { size: "xs" },
	inlineRowActions: 3,
	cardBreakpoint: "xs",
	sortLabel: "Sort by",
	actionsLabel: "Actions",
	moreActionsLabel: "More actions",
	undoLabel: "Undo",
	errorMessage: "That didn't work. Try again.",
	noRecordsText: "No records",
	noMatchText: "Nothing matches these filters",
	loadMoreLabel: "Load more",
	loadingLabel: "Loading",
} satisfies Partial<RecordTableProps>;

const placeholderRows = [0, 1, 2, 3, 4].map((row) => ({ row }));

// How many more rows a table without pages draws each time its end scrolls into view
const rowsPerLoad = 50;

// What a table keeps of its look while its first records load
const placeholderProps = [
	"withTableBorder",
	"withColumnBorders",
	"withRowBorders",
	"borderRadius",
	"shadow",
	"striped",
	"verticalSpacing",
	"horizontalSpacing",
	"fz",
	"className",
	"style",
	"height",
	"noHeader",
	"page",
	"onPageChange",
	"totalRecords",
	"recordsPerPage",
	"recordsPerPageOptions",
	"onRecordsPerPageChange",
	"recordsPerPageLabel",
	"paginationText",
	"paginationSize",
	"paginationWithEdges",
	"selectionColumnStyle",
] as const;

const pick = (props: object, names: readonly string[]) =>
	Object.fromEntries(Object.entries(props).filter(([name]) => names.includes(name)));

interface RowActionButtonProps {
	action: RowAction;
	pending: boolean;
	failure: ReactNode;
	onTrigger: () => void;
	onDownloadStart: () => void;
	onDownloadError: (error: unknown) => void;
}

function RowActionButton({
	action,
	pending,
	failure,
	onTrigger,
	onDownloadStart,
	onDownloadError,
}: RowActionButtonProps) {
	const { linkComponent: Link } = useBlocksSettings();
	const theme = useMantineTheme();

	const { label, icon, tone, disabledReason } = action;

	const hover = tone && !failure ? theme.variantColorResolver({ color: tone, variant: "subtle", theme }) : undefined;

	const button = (
		<RowDownload action={action} onStart={onDownloadStart} onError={onDownloadError}>
			{(download, downloading) => {
				const target = (
					<ActionIcon
						color={failure ? "danger" : "neutral"}
						style={hover ? { "--ai-hover": hover.hover, "--ai-hover-color": hover.color } : undefined}
						aria-label={label}
						loading={pending || downloading}
						renderRoot={linkRoot(Link, action)}
						onClick={download ?? onTrigger}
					>
						{icon}
					</ActionIcon>
				);

				return disabledReason ? (
					<PermissionGate disabledReason={disabledReason}>{target}</PermissionGate>
				) : (
					<Tooltip label={failure ?? label} color={failure ? "danger" : undefined}>
						{target}
					</Tooltip>
				);
			}}
		</RowDownload>
	);

	if (disabledReason) {
		return button;
	}

	return (
		<>
			{button}
			{failure && <VisuallyHidden role="alert">{failure}</VisuallyHidden>}
		</>
	);
}

interface RowDownloadProps {
	action: RowAction;
	onStart: () => void;
	onSettle?: () => void;
	onError: (error: unknown) => void;
	children: (download: (() => void) | undefined, downloading: boolean) => ReactNode;
}

function RowDownload({ action, onStart, onSettle, onError, children }: RowDownloadProps) {
	if (action.download === undefined) {
		return children(undefined, false);
	}

	return (
		<DownloadTrigger
			data={action.download}
			fileName={action.fileName}
			onDownloadComplete={onSettle}
			onError={(error) => {
				onSettle?.();
				onError(error);
			}}
		>
			{({ download, loading }) =>
				children(() => {
					onStart();
					download();
				}, loading)
			}
		</DownloadTrigger>
	);
}

interface RowMenuItemsProps {
	actions: RowAction[];
	onTrigger: (action: RowAction) => void;
	onDownloadStart: (action: RowAction) => void;
	onDownloadSettle?: () => void;
	onDownloadError: (action: RowAction, error: unknown) => void;
}

function RowMenuItems({ actions, onTrigger, onDownloadStart, onDownloadSettle, onDownloadError }: RowMenuItemsProps) {
	const { linkComponent: Link } = useBlocksSettings();

	return actions.map((action) => (
		<RowDownload
			key={action.label}
			action={action}
			onStart={() => onDownloadStart(action)}
			onSettle={onDownloadSettle}
			onError={(error) => onDownloadError(action, error)}
		>
			{(download) => (
				<Menu.Item
					leftSection={action.icon}
					color={action.tone}
					disabled={Boolean(action.disabledReason)}
					renderRoot={linkRoot(Link, action)}
					onClick={() => (download ? download() : onTrigger(action))}
				>
					{action.label}
					{action.disabledReason && <Text c="dimmed">{action.disabledReason}</Text>}
				</Menu.Item>
			)}
		</RowDownload>
	));
}

interface RowActionsMenuProps extends Omit<RowMenuItemsProps, "onDownloadSettle"> {
	label: string;
	pending: boolean;
	failure: ReactNode;
}

function RowActionsMenu({ label, pending, failure, onDownloadStart, ...items }: RowActionsMenuProps) {
	const [downloads, setDownloads] = useState(0);

	return (
		<>
			<Menu position="bottom-end">
				<Menu.Target>
					<Tooltip label={failure ?? label} color={failure ? "danger" : undefined}>
						<ActionIcon color={failure ? "danger" : "neutral"} aria-label={label} loading={pending || downloads > 0}>
							<IconDots size="1em" aria-hidden />
						</ActionIcon>
					</Tooltip>
				</Menu.Target>
				<Menu.Dropdown>
					<RowMenuItems
						{...items}
						onDownloadStart={(action) => {
							onDownloadStart(action);
							setDownloads((count) => count + 1);
						}}
						onDownloadSettle={() => setDownloads((count) => count - 1)}
					/>
				</Menu.Dropdown>
			</Menu>
			{failure && <VisuallyHidden role="alert">{failure}</VisuallyHidden>}
		</>
	);
}

// The rows a key moves the focus by
const steps: Record<string, number> = {
	ArrowDown: 1,
	j: 1,
	J: 1,
	ArrowUp: -1,
	k: -1,
	K: -1,
	Home: Number.NEGATIVE_INFINITY,
	End: Number.POSITIVE_INFINITY,
};

const rowFrom = (row: HTMLElement, step: number) => {
	const rows = [...(row.parentElement?.querySelectorAll<HTMLElement>(":scope > [data-row-index]") ?? [])];

	return rows[Math.min(Math.max(rows.indexOf(row) + step, 0), rows.length - 1)];
};

function inGroups<Row>(records: Row[], groupOf: (record: Row) => string, options: FieldDefinition["options"] = []) {
	const order = [...new Set([...options.map(({ value }) => String(value)), ...records.map(groupOf)])];

	return records.toSorted((first, second) => order.indexOf(groupOf(first)) - order.indexOf(groupOf(second)));
}

const isAction = (action: RowAction | false | null | undefined): action is RowAction => Boolean(action);

export const RecordTable = genericFactory<RecordTableFactory>(<Row,>(_props: RecordTableProps<Row>) => {
	"use memo";

	const {
		columns,
		rowActions,
		inlineRowActions,
		actionsLabel,
		moreActionsLabel,
		undoLabel,
		errorMessage,
		storageKey,
		renderDetails,
		detailsTitle,
		cardBreakpoint,
		sortLabel,
		renderCard,
		groupBy,
		hasMore,
		onLoadMore,
		loadMoreLabel,
		loadingLabel,
		minHeight: ownMinHeight,
		noRecordsText: ownNoRecordsText,
		noMatchText,
		query,
		...given
	} = useProps("RecordTable", defaultProps, _props);

	const [details, setDetails] = useState<{ id: RecordId; opened: boolean } | null>(null);
	const [highlighted, setHighlighted] = useState<RecordId | null>(null);
	const [confirming, setConfirming] = useState<{ key: string; action: RowAction; opened: boolean } | null>(null);
	const [context, setContext] = useState<{ id: RecordId; x: number; y: number } | null>(null);
	const [collapsed, setCollapsed] = useState<string[]>([]);
	const [drawn, setDrawn] = useState(rowsPerLoad);

	const contextRow = useRef<HTMLElement | null>(null);
	const tableId = useId();

	const fieldType = useFieldTypes();
	const { linkComponent: Link } = useBlocksSettings();
	const [{ locale }] = useFormatSettings();
	const { search, where } = useFilters();
	const wide = useMatches({ base: false, sm: true });
	const theme = useMantineTheme();
	const inPanel = use(InPanelContext);
	const { width, tableRef, cardsRef } = useTableWidth(given.tableRef);

	const narrowerThan = (breakpoint: MantineBreakpoint) =>
		width > 0 && width < Number(px(theme.breakpoints[breakpoint]));
	const cards = Boolean(cardBreakpoint) && narrowerThan(cardBreakpoint || "sm");
	const undoable = useUndoable({ undoLabel, errorMessage });
	const { pending, failures, run, clearFailure } = useKeyedActions(errorMessage);

	const others = {
		...given,
		// The radius follows a frame, the table's border or a panel's: without one it only rounds the last row's hover
		borderRadius:
			given.borderRadius ?? (given.withTableBorder || inPanel ? "var(--mantine-radius-default)" : undefined),
		records: given.records ?? query?.data,
		fetching: given.fetching ?? query?.isFetching ?? query?.isLoading,
	} as typeof given;

	const noRecordsText = search || where ? noMatchText : ownNoRecordsText;
	const records = others.records ?? [];
	const openDetails = (id: RecordId) => setDetails({ id, opened: true });

	const idOf = (record: Row) => getRecordId(record, others.idAccessor ?? "id") as RecordId;

	const groupColumn = columns.find(({ accessor }) => groupBy !== undefined && accessor === groupBy);
	const groupOf = (record: Row) => String(readPath(record, String(groupBy)));
	const ordered = groupBy === undefined ? records : inGroups(records, groupOf, groupColumn?.options);
	// Without pages or its own loading, a long list draws its rows as it scrolls
	const windowed = !onLoadMore && others.page === undefined && ordered.length > drawn;
	const rows = windowed ? ordered.slice(0, drawn) : ordered;
	const hidden = (record: Row) => groupBy !== undefined && collapsed.includes(groupOf(record));
	const shownRows = rows.filter((record) => !hidden(record));

	const actions = new Map(rows.map((record) => [record, rowActions?.(record).filter(isAction).map(undoable) ?? []]));
	const counts = [...actions.values()].map((list) => list.length);
	const withActions = counts.some((count) => count > 0);
	const folded = cards || counts.some((count) => count > inlineRowActions);

	const keyOf = (record: Row, action: RowAction) => `${idOf(record)}:${action.label}`;
	const pendingOf = (record: Row, action: RowAction) => pending.has(keyOf(record, action));
	const failureOf = (record: Row, action: RowAction) => failures.get(keyOf(record, action)) ?? null;
	const startDownload = (record: Row, action: RowAction) => clearFailure(keyOf(record, action));
	const failDownload = (record: Row, action: RowAction, error: unknown) =>
		run(keyOf(record, action), () => Promise.reject(error));

	const trigger = (record: Row, action: RowAction) => {
		const { run: act } = action;

		if (asks(action)) {
			clearFailure(keyOf(record, action));

			return setConfirming({ key: keyOf(record, action), action, opened: true });
		}

		if (act) {
			run(keyOf(record, action), () => act({}));
		}
	};

	const actionsColumn = {
		accessor: "rowActions",
		title: <VisuallyHidden>{actionsLabel}</VisuallyHidden>,
		width: "0%",
		cellsStyle: () => ({ paddingBlock: 0, paddingInline: "var(--mantine-spacing-xs)" }),
	};

	const shown = ({
		type,
		options,
		resource,
		currency,
		statusNamespace,
		visibleFrom,
		...rest
	}: RecordTableColumn<Row>) => {
		const column = { ...rest, ...(visibleFrom && narrowerThan(visibleFrom) && { hidden: true }) };
		const name = String(column.accessor);
		const title = column.title ?? fieldLabel({ name });

		if (type === undefined) {
			return { ...column, title } as DataTableColumn<Row>;
		}

		const field: FieldDefinition = {
			name,
			type,
			options,
			resource,
			statusNamespace,
			currency: typeof currency === "string" ? currency : undefined,
		};

		return {
			...displayColumn(field, fieldType(type), typeof currency === "function" ? currency : undefined),
			...column,
			title,
		} as DataTableColumn<Row>;
	};

	const identity = columns.findIndex(({ href }) => href !== undefined);
	const opener = renderDetails && identity === -1 ? 0 : -1;
	const cellOf = (column: DataTableColumn<Row>, record: Row, row: number) =>
		column.render ? column.render(record, row) : (readPath(record, String(column.accessor)) as ReactNode);

	const typed = columns.map(({ href, ...entry }, index): DataTableColumn<Row> => {
		const column = shown(entry);

		if (index === opener) {
			return {
				...column,
				render: (record, row) => (
					<Anchor
						component="button"
						type="button"
						inherit
						c="inherit"
						fw={500}
						ta="start"
						onClick={(event) => {
							event.stopPropagation();
							openDetails(idOf(record));
						}}
					>
						{cellOf(column, record, row)}
					</Anchor>
				),
			};
		}

		if (href === undefined) {
			return column;
		}

		return {
			...column,
			render: (record, row) => {
				const content = cellOf(column, record, row);
				const to = href(record);

				if (to === undefined) {
					return content;
				}

				return (
					<Anchor
						inherit
						c={index === identity ? undefined : "inherit"}
						renderRoot={(root) => <Link {...root} href={to} />}
						onClick={(event) => event.stopPropagation()}
					>
						{content}
					</Anchor>
				);
			},
		};
	});

	// mantine-datatable's empty state needs room below the header
	const minHeight = ownMinHeight ?? (others.records?.length === 0 ? "var(--blocks-scroll-height)" : undefined);

	const layout = useColumnLayout<Row>({ columns: typed, storageKey });

	const detailed = details && records.find((record) => idOf(record) === details.id);
	const titleOf = (record: Row) => {
		if (detailsTitle) {
			return detailsTitle(record);
		}

		const value = columns[0] && readPath(record, String(columns[0].accessor));

		return typeof value === "string" || typeof value === "number" ? value : undefined;
	};

	const highlightedRecord = shownRows.find((record) => idOf(record) === highlighted);
	const focusable = highlightedRecord ?? shownRows[0];
	const heading = highlightedRecord && titleOf(highlightedRecord);

	useRegisterActions(
		highlightedRecord
			? (actions.get(highlightedRecord) ?? []).flatMap((action): Action[] => {
					const { label, icon, disabledReason, href, target } = action;
					const base = {
						id: `${tableId}${label}`,
						label,
						icon,
						disabledReason,
						group: typeof heading === "string" || typeof heading === "number" ? String(heading) : undefined,
					};

					if (href !== undefined) {
						return [{ ...base, href, target }];
					}

					return action.download === undefined ? [{ ...base, run: () => trigger(highlightedRecord, action) }] : [];
				})
			: [],
	);

	const { selectedRecords, onSelectedRecordsChange, isRecordSelectable } = others;
	const selectedIds = new Set(selectedRecords?.map(idOf));

	const select = (picked: Row[]) =>
		onSelectedRecordsChange?.([
			...(selectedRecords ?? []),
			...new Set(
				picked.filter(
					(record) => !selectedIds.has(idOf(record)) && (isRecordSelectable?.(record, rows.indexOf(record)) ?? true),
				),
			),
		]);

	const toggle = (record: Row) =>
		selectedIds.has(idOf(record))
			? onSelectedRecordsChange?.(selectedRecords?.filter((other) => idOf(other) !== idOf(record)) ?? [])
			: select([record]);

	const keyDown = (event: KeyboardEvent<HTMLElement>, record: Row) => {
		const row = event.currentTarget;
		const step = steps[event.key];

		if (event.target !== row || event.altKey || event.ctrlKey || event.metaKey) {
			return;
		}

		if (step !== undefined) {
			const next = rowFrom(row, step);

			event.preventDefault();

			if (event.shiftKey && next) {
				select([record, rows[Number(next.dataset.rowIndex)] as Row]);
			}

			return next?.focus();
		}

		if (event.key === "Enter") {
			event.preventDefault();

			return renderDetails ? openDetails(idOf(record)) : row.querySelector<HTMLElement>("a[href]")?.click();
		}

		if ((event.key === "x" || event.key === " ") && onSelectedRecordsChange) {
			event.preventDefault();
			toggle(record);
		}
	};

	const openContext = (event: MouseEvent<HTMLElement>, record: Row, index: number) => {
		others.onRowContextMenu?.({ event, record, index });

		const menu = (actions.get(record) ?? []).length > 0;
		const own = (event.target as Element).closest("a[href], input, textarea");

		if (event.defaultPrevented || !menu || own) {
			return;
		}

		const box = event.currentTarget.getBoundingClientRect();
		const keyboard = event.clientX === 0 && event.clientY === 0;

		event.preventDefault();
		contextRow.current = event.currentTarget;
		setContext({ id: idOf(record), x: keyboard ? box.left : event.clientX, y: keyboard ? box.bottom : event.clientY });
	};

	const closeContext = () => {
		setContext(null);
		contextRow.current?.focus();
	};

	const rowAttributes = (record: Row, index: number) => ({
		tabIndex: record === focusable ? 0 : -1,
		"data-row-index": index,
		onFocus: () => setHighlighted(idOf(record)),
		onKeyDown: (event: KeyboardEvent<HTMLElement>) => keyDown(event, record),
		...(withActions && { onContextMenu: (event: MouseEvent<HTMLElement>) => openContext(event, record, index) }),
		...others.customRowAttributes?.(record, index),
	});

	const groupSizes = new Map<string, number>();

	for (const record of ordered) {
		groupSizes.set(groupOf(record), (groupSizes.get(groupOf(record)) ?? 0) + 1);
	}

	const groupHeader = (record: Row, index: number) => {
		const previous = rows[index - 1];
		const group = groupOf(record);
		const open = !collapsed.includes(group);

		if (groupBy === undefined || (previous !== undefined && groupOf(previous) === group)) {
			return null;
		}

		return (
			<UnstyledButton
				aria-expanded={open}
				onClick={() => setCollapsed(open ? [...collapsed, group] : collapsed.filter((other) => other !== group))}
			>
				<Group gap="xs" wrap="nowrap">
					<IconChevronDown size="1em" aria-hidden style={open ? undefined : { transform: "rotate(-90deg)" }} />
					<Text span fw={500}>
						{groupColumn ? cellOf(shown(groupColumn), record, index) : group}
					</Text>
					<Text span c="dimmed">
						{formatNumber(groupSizes.get(group) ?? 0, { locale })}
					</Text>
				</Group>
			</UnstyledButton>
		);
	};

	const span = layout.effectiveColumns.length + (rowActions ? 1 : 0) + (selectedRecords ? 1 : 0);

	const groupedRow: DataTableProps<Row>["rowFactory"] = (row) => {
		const header = groupHeader(row.record, row.index);
		const own = others.rowFactory?.(row) ?? (
			<>
				<Table.Tr {...row.rowProps}>{row.children}</Table.Tr>
				{row.expandedElement}
			</>
		);

		return (
			<>
				{header && (
					<Table.Tr className={classes.group}>
						<Table.Td colSpan={span}>{header}</Table.Td>
					</Table.Tr>
				)}
				{!hidden(row.record) && own}
			</>
		);
	};

	const onRowClick: DataTableProps<Row>["onRowClick"] = renderDetails
		? (click) => {
				others.onRowClick?.(click);

				if (!(click.event.target as Element).closest(interactive)) {
					openDetails(idOf(click.record));
				}
			}
		: others.onRowClick;

	const buttonsOf = (record: Row) => {
		const own = actions.get(record) ?? [];

		if (own.length === 0) {
			return null;
		}

		return (
			<Group gap="xs" justify="flex-end" wrap="nowrap" onClick={(event) => event.stopPropagation()}>
				{folded ? (
					<RowActionsMenu
						actions={own}
						label={moreActionsLabel}
						pending={own.some((action) => pendingOf(record, action))}
						failure={own.map((action) => failureOf(record, action)).find(Boolean)}
						onTrigger={(action) => trigger(record, action)}
						onDownloadStart={(action) => startDownload(record, action)}
						onDownloadError={(action, error) => failDownload(record, action, error)}
					/>
				) : (
					own.map((action) => (
						<RowActionButton
							key={action.label}
							action={action}
							pending={pendingOf(record, action)}
							failure={failureOf(record, action)}
							onTrigger={() => trigger(record, action)}
							onDownloadStart={() => startDownload(record, action)}
							onDownloadError={(error) => failDownload(record, action, error)}
						/>
					))
				)}
			</Group>
		);
	};

	if (query?.error && records.length === 0) {
		return <AsyncState query={query} />;
	}

	if (!cards && others.fetching && records.length === 0) {
		return (
			<DataTable
				{...(pick(others, placeholderProps) as object)}
				tableRef={tableRef}
				aria-busy
				className={clsx(classes.table, others.className)}
				noRecordsText=""
				idAccessor="row"
				records={placeholderRows}
				{...(others.selectedRecords && {
					selectedRecords: [],
					onSelectedRecordsChange: () => {},
					isRecordSelectable: () => false,
				})}
				columns={[
					...layout.effectiveColumns.map(
						({ accessor, title, width, textAlign, hidden, titleClassName, cellsClassName }, column) => ({
							accessor: String(accessor),
							title,
							width,
							textAlign,
							hidden,
							titleClassName,
							cellsClassName: typeof cellsClassName === "string" ? cellsClassName : undefined,
							render: ({ row }: { row: number }) => (
								<Skeleton
									height="1em"
									radius="xl"
									width={`${45 + ((row * 3 + column * 5) % 7) * 7}%`}
									display="inline-block"
								/>
							),
						}),
					),
					{
						...actionsColumn,
						hidden: !rowActions,
						render: () => <Skeleton height="var(--blocks-control-height)" width="var(--blocks-control-height)" />,
					},
				]}
			/>
		);
	}

	const contextRecord = context && rows.find((record) => idOf(record) === context.id);

	const table = cards ? (
		<RecordCards<Row>
			table={others as CardsTableProps<Row>}
			columns={layout.effectiveColumns}
			headingAccessor={String(columns[Math.max(identity, opener, 0)]?.accessor)}
			records={rows}
			idOf={idOf}
			cellOf={cellOf}
			actionsOf={buttonsOf}
			renderCard={renderCard}
			groupHeader={groupBy === undefined ? undefined : groupHeader}
			hidden={hidden}
			noRecordsText={noRecordsText}
			sortLabel={sortLabel}
			onRowClick={onRowClick}
			rootRef={cardsRef}
		/>
	) : (
		<DataTable<Row>
			pinLastColumn={withActions && wide}
			sortIcons={{
				sorted: <IconArrowUp size="1em" />,
				unsorted: <IconSelector size="1em" className={classes.unsorted} />,
			}}
			{...(others as object)}
			tableRef={tableRef}
			records={rows}
			className={clsx(classes.table, others.className)}
			classNames={{ ...others.classNames, pagination: clsx(classes.pagination, others.classNames?.pagination) }}
			style={[{ "--record-table-spacing": getSpacing(others.horizontalSpacing) }, others.style]}
			selectionColumnClassName={clsx(classes.selector, others.selectionColumnClassName)}
			customRowAttributes={rowAttributes}
			rowFactory={groupBy === undefined ? others.rowFactory : groupedRow}
			onRowClick={onRowClick}
			minHeight={minHeight}
			noRecordsText={noRecordsText}
			columns={[
				...layout.effectiveColumns,
				...(rowActions
					? [
							{
								...actionsColumn,
								textAlign: "right" as const,
								hidden: !withActions,
								render: (record: Row) =>
									buttonsOf(record) ?? (
										<ActionIcon component="span" variant="transparent" aria-hidden style={{ visibility: "hidden" }} />
									),
							},
						]
					: []),
			]}
		/>
	);

	return (
		<>
			{table}
			{(onLoadMore || windowed) && (
				<LoadMore
					hasMore={onLoadMore ? hasMore : windowed}
					itemCount={rows.length}
					onLoadMore={onLoadMore ?? (() => setDrawn(drawn + rowsPerLoad))}
					loadMoreLabel={loadMoreLabel}
					loadingLabel={loadingLabel}
					errorMessage={errorMessage}
					py="xs"
				/>
			)}
			{context && contextRecord && (
				<Menu opened onChange={(opened) => !opened && closeContext()} position="bottom-start">
					<Menu.Target>
						<div style={{ position: "fixed", left: context.x, top: context.y }} />
					</Menu.Target>
					<Menu.Dropdown>
						<RowMenuItems
							actions={actions.get(contextRecord) ?? []}
							onTrigger={(action) => trigger(contextRecord, action)}
							onDownloadStart={(action) => startDownload(contextRecord, action)}
							onDownloadError={(action, error) => failDownload(contextRecord, action, error)}
						/>
					</Menu.Dropdown>
				</Menu>
			)}
			{confirming && (
				<ConfirmAction
					key={confirming.key}
					{...confirmProps(confirming.action)}
					opened={confirming.opened}
					onClose={() => setConfirming({ ...confirming, opened: false })}
					errorMessage={errorMessage}
				/>
			)}
			{renderDetails && (
				<RecordDrawer
					opened={Boolean(details?.opened && detailed)}
					onClose={() => setDetails((current) => current && { ...current, opened: false })}
					title={detailed && titleOf(detailed)}
					recordIds={shownRows.map(idOf)}
					recordId={details?.id}
					onRecordChange={openDetails}
				>
					{detailed && renderDetails(detailed)}
				</RecordDrawer>
			)}
		</>
	);
});

RecordTable.displayName = "mantine-blocks/RecordTable";
