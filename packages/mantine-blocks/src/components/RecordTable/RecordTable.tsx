import {
	ActionIcon,
	Anchor,
	DownloadTrigger,
	type DownloadTriggerData,
	type Factory,
	Group,
	genericFactory,
	type MantineBreakpoint,
	Menu,
	Skeleton,
	Text,
	Tooltip,
	useMantineTheme,
	useMatches,
	useProps,
	VisuallyHidden,
} from "@mantine/core";
import { IconDots } from "@tabler/icons-react";
import clsx from "clsx";
import { DataTable, type DataTableColumn, type DataTableProps, getRecordId } from "mantine-datatable";
import { type ReactNode, type Ref, useState } from "react";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { readPath } from "../../core/path";
import { type ActionForm, asks, confirmProps } from "../../shared/actions";
import { useAsyncAction } from "../../shared/asyncAction";
import { useColumnLayout } from "../../shared/columnLayout";
import { displayColumn } from "../../shared/fieldColumn";
import { useFieldTypes } from "../../shared/fieldTypes";
import { useFilters } from "../../shared/filterScope";
import { linkRoot } from "../../shared/linkRoot";
import { useMediaMatch } from "../../shared/mediaQuery";
import type { RecordId } from "../../shared/record";
import { useBlocksSettings } from "../../theme/BlocksProvider";
import type { Tone } from "../../theme/createTheme";
import { ConfirmAction } from "../ConfirmAction/ConfirmAction";
import { PermissionGate } from "../PermissionGate/PermissionGate";
import { RecordDrawer } from "../RecordDrawer/RecordDrawer";
import { type CardsTableProps, interactive, RecordCards } from "./RecordCards";
import classes from "./RecordTable.module.css";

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
		| (ActionForm & {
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
	/** A row's buttons, each `{ label, icon, tone, run, confirm, fields, href, target, download, fileName, disabledReason }`. `run` may be async, `confirm` asks first with that consequence, and `fields` ask for values, which `run` gets. `download` saves a file, or what a function fetches. Their column shows while a row has one, and stays in view when the table scrolls sideways. */
	rowActions?: (record: Row) => (RowAction | false | null | undefined)[];
	/** How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions. @default 3 */
	inlineRowActions?: number;
	/** Accessible name of the actions column @default "Actions" */
	actionsLabel?: string;
	/** Accessible name of the button that opens a row's menu @default "More actions" */
	moreActionsLabel?: string;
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
	/** Lists the records as cards while the screen is narrower than this breakpoint: the first column heads each card and the others follow as labelled values, with the table's selection, actions, details, expansion and pages. `false` keeps the table. @default "sm" */
	cardBreakpoint?: MantineBreakpoint | false;
	/** A card's content, in place of its columns */
	renderCard?: (record: Row) => ReactNode;
};

export type RecordTableFactory = Factory<{
	props: RecordTableProps;
	ref: HTMLTableElement;
	signature: <Row>(props: RecordTableProps<Row> & { ref?: Ref<HTMLTableElement> }) => React.JSX.Element;
}>;

const defaultProps = {
	defaultColumnProps: { noWrap: true },
	withTableBorder: true,
	borderRadius: "var(--mantine-radius-default)",
	inlineRowActions: 3,
	cardBreakpoint: "sm",
	actionsLabel: "Actions",
	moreActionsLabel: "More actions",
	errorMessage: "That didn't work. Try again.",
	noMatchText: "Nothing matches these filters",
} satisfies Partial<RecordTableProps>;

const placeholderRows = [0, 1, 2, 3, 4].map((row) => ({ row }));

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

function RowActionButton({ action, errorMessage }: { action: RowAction; errorMessage: ReactNode }) {
	const [confirming, setConfirming] = useState(false);

	const { linkComponent: Link } = useBlocksSettings();
	const theme = useMantineTheme();
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const { label, icon, tone, run: act, disabledReason } = action;

	const hover = tone && !failure ? theme.variantColorResolver({ color: tone, variant: "subtle", theme }) : undefined;

	const button = (
		<RowDownload action={action} onStart={clearFailure} onError={(error) => run(() => Promise.reject(error))}>
			{(download, downloading) => {
				const target = (
					<ActionIcon
						variant="subtle"
						color={failure ? "danger" : "neutral"}
						style={hover ? { "--ai-hover": hover.hover, "--ai-hover-color": hover.color } : undefined}
						aria-label={label}
						loading={pending || downloading}
						renderRoot={linkRoot(Link, action)}
						onClick={() => {
							if (download) {
								download();
							} else if (asks(action)) {
								setConfirming(true);
							} else if (act) {
								run(() => act({}));
							}
						}}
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
			{asks(action) && (
				<ConfirmAction
					{...confirmProps(action)}
					opened={confirming}
					onClose={() => setConfirming(false)}
					errorMessage={errorMessage}
				/>
			)}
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

interface RowActionsMenuProps {
	actions: RowAction[];
	label: string;
	errorMessage: ReactNode;
}

function RowActionsMenu({ actions, label, errorMessage }: RowActionsMenuProps) {
	const [confirming, setConfirming] = useState<{ action: RowAction; opened: boolean }>();
	const [downloads, setDownloads] = useState(0);

	const { linkComponent: Link } = useBlocksSettings();
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	return (
		<>
			<Menu position="bottom-end">
				<Menu.Target>
					<Tooltip label={failure ?? label} color={failure ? "danger" : undefined}>
						<ActionIcon
							variant="subtle"
							color={failure ? "danger" : "neutral"}
							aria-label={label}
							loading={pending || downloads > 0}
						>
							<IconDots size="1.1em" aria-hidden />
						</ActionIcon>
					</Tooltip>
				</Menu.Target>
				<Menu.Dropdown>
					{actions.map((action) => (
						<RowDownload
							key={action.label}
							action={action}
							onStart={() => {
								clearFailure();
								setDownloads((count) => count + 1);
							}}
							onSettle={() => setDownloads((count) => count - 1)}
							onError={(error) => run(() => Promise.reject(error))}
						>
							{(download) => (
								<Menu.Item
									leftSection={action.icon}
									color={action.tone}
									disabled={Boolean(action.disabledReason)}
									renderRoot={linkRoot(Link, action)}
									onClick={() => {
										const { run: act } = action;

										if (download) {
											download();
										} else if (asks(action)) {
											setConfirming({ action, opened: true });
										} else if (act) {
											run(() => act({}));
										}
									}}
								>
									{action.label}
									{action.disabledReason && (
										<Text size="xs" c="dimmed">
											{action.disabledReason}
										</Text>
									)}
								</Menu.Item>
							)}
						</RowDownload>
					))}
				</Menu.Dropdown>
			</Menu>
			{failure && <VisuallyHidden role="alert">{failure}</VisuallyHidden>}
			{confirming && (
				<ConfirmAction
					key={confirming.action.label}
					opened={confirming.opened}
					{...confirmProps(confirming.action)}
					onClose={() => setConfirming({ ...confirming, opened: false })}
					errorMessage={errorMessage}
				/>
			)}
		</>
	);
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
		errorMessage,
		storageKey,
		renderDetails,
		detailsTitle,
		cardBreakpoint,
		renderCard,
		minHeight: ownMinHeight,
		noRecordsText: ownNoRecordsText,
		noMatchText,
		...others
	} = useProps("RecordTable", defaultProps, _props);

	const [details, setDetails] = useState<{ id: RecordId; opened: boolean } | null>(null);

	const fieldType = useFieldTypes();
	const { linkComponent: Link } = useBlocksSettings();
	const { search, where } = useFilters();
	const wide = useMatches({ base: false, sm: true });
	const theme = useMantineTheme();
	const cards = useMediaMatch(cardBreakpoint ? `(width < ${theme.breakpoints[cardBreakpoint]})` : "not all");

	const noRecordsText = search || where ? noMatchText : ownNoRecordsText;
	const records = others.records ?? [];
	const openDetails = (id: RecordId) => setDetails({ id, opened: true });

	const idOf = (record: Row) => getRecordId(record, others.idAccessor ?? "id") as RecordId;

	const actions = new Map(records.map((record) => [record, rowActions?.(record).filter(isAction) ?? []]));
	const counts = [...actions.values()].map((list) => list.length);
	const withActions = counts.some((count) => count > 0);
	const folded = counts.some((count) => count > inlineRowActions);

	const actionsColumn = {
		accessor: "rowActions",
		title: <VisuallyHidden>{actionsLabel}</VisuallyHidden>,
		width: "0%",
		cellsStyle: () => ({ paddingInline: "var(--mantine-spacing-xs)" }),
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
		const hide = visibleFrom && classes[visibleFrom];
		const { cellsClassName } = rest;
		const column = {
			...rest,
			...(hide && {
				titleClassName: clsx(rest.titleClassName, hide),
				cellsClassName:
					typeof cellsClassName === "function"
						? (record: Row, index: number) => clsx(cellsClassName(record, index), hide)
						: clsx(cellsClassName, hide),
			}),
		};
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
	const responsive = columns.some(({ visibleFrom }) => visibleFrom !== undefined);

	const breakpointClass = (accessor: unknown) => {
		const from = columns.find((column) => column.accessor === accessor)?.visibleFrom;

		return from && classes[from];
	};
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
	const minHeight = ownMinHeight ?? (others.records?.length === 0 ? 200 : undefined);

	const layout = useColumnLayout<Row>({ columns: typed, storageKey });

	const detailed = details && records.find((record) => idOf(record) === details.id);
	const titleOf = (record: Row) => {
		if (detailsTitle) {
			return detailsTitle(record);
		}

		const value = columns[0] && readPath(record, String(columns[0].accessor));

		return typeof value === "string" || typeof value === "number" ? value : undefined;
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
			<Group gap={2} justify="flex-end" wrap="nowrap" onClick={(event) => event.stopPropagation()}>
				{folded ? (
					<RowActionsMenu actions={own} label={moreActionsLabel} errorMessage={errorMessage} />
				) : (
					own.map((action) => <RowActionButton key={action.label} action={action} errorMessage={errorMessage} />)
				)}
			</Group>
		);
	};

	if (!cards && others.fetching && records.length === 0) {
		return (
			<DataTable
				{...(pick(others, placeholderProps) as object)}
				className={clsx(responsive && classes.root, others.className)}
				aria-busy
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
							// A function can't class a placeholder row, so the column's breakpoint does
							accessor: String(accessor),
							title,
							width,
							textAlign,
							hidden,
							titleClassName,
							cellsClassName: typeof cellsClassName === "string" ? cellsClassName : breakpointClass(accessor),
							render: ({ row }: { row: number }) => (
								<Skeleton
									height={12}
									radius="xl"
									width={`${45 + ((row * 3 + column * 5) % 7) * 7}%`}
									display="inline-block"
								/>
							),
						}),
					),
					{ ...actionsColumn, hidden: !rowActions, render: () => <Skeleton height={28} width={28} /> },
				]}
			/>
		);
	}

	const table = cards ? (
		<RecordCards<Row>
			table={others as CardsTableProps<Row>}
			columns={layout.effectiveColumns}
			headingAccessor={String(columns[Math.max(identity, opener, 0)]?.accessor)}
			records={records}
			idOf={idOf}
			cellOf={cellOf}
			actionsOf={buttonsOf}
			renderCard={renderCard}
			noRecordsText={noRecordsText ?? "No records"}
			onRowClick={onRowClick}
		/>
	) : (
		<DataTable<Row>
			pinLastColumn={withActions && wide}
			{...(others as object)}
			className={clsx(responsive && classes.root, others.className)}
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

	if (!renderDetails) {
		return table;
	}

	return (
		<>
			{table}
			<RecordDrawer
				opened={Boolean(details?.opened && detailed)}
				onClose={() => setDetails((current) => current && { ...current, opened: false })}
				title={detailed && titleOf(detailed)}
				recordIds={records.map(idOf)}
				recordId={details?.id}
				onRecordChange={openDetails}
			>
				{detailed && renderDetails(detailed)}
			</RecordDrawer>
		</>
	);
});

RecordTable.displayName = "mantine-blocks/RecordTable";
