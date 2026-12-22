import {
	ActionIcon,
	Box,
	type BoxProps,
	Button,
	type ElementProps,
	type Factory,
	factory,
	Group,
	Loader,
	Menu,
	OverflowList,
	Popover,
	Stack,
	type StylesApiProps,
	Tabs,
	Text,
	TextInput,
	Tooltip,
	useProps,
	useStyles,
} from "@mantine/core";
import { IconCheck, IconChevronDown, IconDeviceFloppy, IconPlus, IconTrash } from "@tabler/icons-react";
import type { DataTableColumn } from "mantine-datatable";
import { type ReactNode, use, useState } from "react";
import { type FilterNode, isEmptyGroup } from "../../core/filters";
import { useAsyncAction } from "../../shared/asyncAction";
import { type ColumnLayout, useColumnLayout } from "../../shared/columnLayout";
import { ListScrollArea, useListSearch } from "../../shared/longLists";
import { usePreference } from "../../shared/stores";
import { ViewContext, type ViewControls, type ViewState } from "../../shared/viewState";
import classes from "./SavedViews.module.css";

export type { ColumnLayout };

export interface SavedViewState extends Pick<ViewState, "search" | "where" | "sort" | "pageSize"> {
	columns?: ColumnLayout;
}

export interface SavedView {
	id: string | number;
	name: string;
	state: SavedViewState;
}

export type SavedViewsStylesNames = "root" | "list" | "overflow";

export interface SavedViewsProps extends BoxProps, StylesApiProps<SavedViewsFactory>, ElementProps<"div"> {
	/** From `useViewState` or `useUrlViewState`, in place of the `ViewScope` around it */
	view?: Pick<ViewControls, "state" | "update" | "reset">;
	/** From `useFieldColumns`, so views also keep the column layout */
	dataTable?: { columns: DataTableColumn<never>[]; storageKey?: string };
	/** Keeps the views in the preferences under this key, in place of `views`, `onSave` and `onDelete` */
	storageKey?: string;
	/** The views the app's backend keeps */
	views?: SavedView[];
	/** Views the app offers as they are, after the default tab and before the saved ones, which can't be updated or deleted */
	presets?: SavedView[];
	/** Saves a new view, or the one with this `id`, and returns its id. The form stays open while it runs and shows the error if it throws. */
	onSave?: (view: {
		id?: SavedView["id"];
		name: string;
		state: SavedViewState;
	}) => SavedView["id"] | Promise<SavedView["id"]>;
	/** Adds Delete to the menu of the open view */
	onDelete?: (id: SavedView["id"]) => unknown;
	/** The first tab, which resets the list to its defaults @default "All" */
	defaultLabel?: string;
	/** Follows the name of a view that was changed since it was opened @default "Modified" */
	modifiedLabel?: string;
	/** Accessible name of the tabs @default "Views" */
	viewsLabel?: string;
	/** The tab that opens the views that don't fit @default "More views" */
	moreLabel?: string;
	/** Placeholder and accessible name of the search over more than 7 views that don't fit @default "Search views" */
	searchPlaceholder?: string;
	/** Shown when that search matches no view @default "No view matches" */
	nothingFoundLabel?: string;
	/** Tooltip and accessible name of the button that saves a new view @default "Save as new view" */
	saveLabel?: string;
	/** @default (name) => `Update ${name}` */
	updateLabel?: (name: string) => string;
	/** @default "Name" */
	nameLabel?: string;
	/** @default "Cancel" */
	cancelLabel?: string;
	/** @default "Save" */
	submitLabel?: string;
	/** @default (name) => `Delete ${name}` */
	deleteLabel?: (name: string) => string;
	/** Shown when `onSave` or `onDelete` throws something other than an Error @default "That didn't work. Try again." */
	errorMessage?: ReactNode;
}

export type SavedViewsFactory = Factory<{
	props: SavedViewsProps;
	ref: HTMLDivElement;
	stylesNames: SavedViewsStylesNames;
}>;

const defaultProps = {
	defaultLabel: "All",
	modifiedLabel: "Modified",
	viewsLabel: "Views",
	moreLabel: "More views",
	searchPlaceholder: "Search views",
	nothingFoundLabel: "No view matches",
	saveLabel: "Save as new view",
	updateLabel: (name: string) => `Update ${name}`,
	nameLabel: "Name",
	cancelLabel: "Cancel",
	submitLabel: "Save",
	deleteLabel: (name: string) => `Delete ${name}`,
	errorMessage: "That didn't work. Try again.",
} satisfies Partial<SavedViewsProps>;

const noColumns: DataTableColumn<never>[] = [];
const noViews: SavedView[] = [];

const allTab = "mantine-blocks-all";
const moreTab = "mantine-blocks-more";

function same(first: unknown, second: unknown): boolean {
	if (first === second) {
		return true;
	}

	if (typeof first !== "object" || typeof second !== "object" || first === null || second === null) {
		return false;
	}

	const keys = (value: object) => Object.entries(value).filter(([, item]) => item !== undefined);
	const firstKeys = keys(first);

	return (
		Array.isArray(first) === Array.isArray(second) &&
		firstKeys.length === keys(second).length &&
		firstKeys.every(([key, item]) => same(item, (second as Record<string, unknown>)[key]))
	);
}

const filtersOf = (where: FilterNode | undefined) => (where && isEmptyGroup(where) ? undefined : where);

function sameLayout(saved: ColumnLayout, current: ColumnLayout) {
	const common = (order: string[], other: string[]) => order.filter((accessor) => other.includes(accessor));
	const hidden = (layout: ColumnLayout) => common(layout.hidden, current.order).sort();

	return (
		same(common(saved.order, current.order), common(current.order, saved.order)) && same(hidden(saved), hidden(current))
	);
}

interface ViewItemsProps {
	views: SavedView[];
	renderItem: (view: SavedView) => ReactNode;
	searchPlaceholder: string;
	nothingFoundLabel: string;
}

function ViewItems({ views, renderItem, searchPlaceholder, nothingFoundLabel }: ViewItemsProps) {
	const search = useListSearch(views, (view) => view.name);

	return (
		<>
			{search.searchable && (
				<Menu.Search
					aria-label={searchPlaceholder}
					placeholder={searchPlaceholder}
					value={search.query}
					onChange={(event) => search.setQuery(event.currentTarget.value)}
				/>
			)}
			<ListScrollArea scrollable={search.searchable}>{search.matching.map(renderItem)}</ListScrollArea>
			{search.matching.length === 0 && <Menu.Empty>{nothingFoundLabel}</Menu.Empty>}
		</>
	);
}

const isSame = (saved: SavedViewState, current: SavedViewState) =>
	saved.search === current.search &&
	same(filtersOf(saved.where), filtersOf(current.where)) &&
	same(saved.sort, current.sort) &&
	saved.pageSize === current.pageSize &&
	(!saved.columns || !current.columns || sameLayout(saved.columns, current.columns));

export const SavedViews = factory<SavedViewsFactory>((_props) => {
	"use memo";

	const props = useProps("SavedViews", defaultProps, _props);
	const {
		view: ownView,
		dataTable,
		storageKey,
		views: appViews,
		presets = noViews,
		onSave: saveInApp,
		onDelete: deleteInApp,
		defaultLabel,
		modifiedLabel,
		viewsLabel,
		moreLabel,
		searchPlaceholder,
		nothingFoundLabel,
		saveLabel,
		updateLabel,
		nameLabel,
		cancelLabel,
		submitLabel,
		deleteLabel,
		errorMessage,
		classNames,
		className,
		style,
		styles,
		unstyled,
		vars,
		attributes,
		...others
	} = props;

	const getStyles = useStyles<SavedViewsFactory>({
		name: "SavedViews",
		classes,
		props,
		className,
		style,
		classNames,
		styles,
		unstyled,
		attributes,
		vars,
	});

	const scope = use(ViewContext);
	const view = ownView ?? scope;

	if (!view) {
		throw new Error("SavedViews needs a ViewScope around it, or a view");
	}

	const [naming, setNaming] = useState(false);
	const [name, setName] = useState("");

	const [stored, setStored] = usePreference<SavedView[]>(`views:${storageKey ?? "default"}`, noViews);
	const views = [...presets, ...(appViews ?? stored)];

	const onSave: NonNullable<SavedViewsProps["onSave"]> =
		saveInApp ??
		(({ id = crypto.randomUUID(), name, state }) => {
			setStored((saved) =>
				saved.some((other) => other.id === id)
					? saved.map((other) => (other.id === id ? { ...other, state } : other))
					: [...saved, { id, name, state }],
			);

			return id;
		});
	const onDelete =
		deleteInApp ??
		(appViews ? undefined : (id: SavedView["id"]) => setStored((saved) => saved.filter((other) => other.id !== id)));

	const layout = useColumnLayout({
		columns: dataTable?.columns ?? noColumns,
		storageKey: dataTable?.storageKey,
	});
	const { pending, failure, run, clearFailure } = useAsyncAction(errorMessage);

	const current: SavedViewState = {
		search: view.state.search,
		where: view.state.where,
		sort: view.state.sort,
		pageSize: view.state.pageSize,
		columns: dataTable?.storageKey ? { order: layout.columnsOrder, hidden: layout.hidden } : undefined,
	};

	const active = views.find((saved) => String(saved.id) === view.state.view);
	const modified = active !== undefined && !isSame(active.state, current);
	const withActions = active !== undefined && !presets.includes(active) && (modified || onDelete !== undefined);

	const close = () => {
		setNaming(false);
		setName("");
		clearFailure();
	};

	const open = (saved: SavedView | undefined) => {
		if (saved) {
			const { search, where, sort, pageSize, columns } = saved.state;

			view.update({ search, where, sort, pageSize, page: 1, view: String(saved.id) });

			if (columns) {
				layout.apply(columns);
			}
		} else {
			view.reset();
			layout.reset();
		}

		close();
	};

	const save = (target: { id?: SavedView["id"]; name: string }) =>
		run(async () => {
			const id = await onSave({ ...target, state: current });

			view.update({ view: String(id) });
			close();
		});

	const remove = (saved: SavedView) =>
		run(async () => {
			await onDelete?.(saved.id);

			if (saved === active) {
				view.update({ view: undefined });
			}
		});

	const label = (saved: SavedView) => (
		<>
			{saved.name}
			{saved === active && modified && (
				<Text span inherit c="dimmed" ml="xs">
					{modifiedLabel}
				</Text>
			)}
		</>
	);

	const actions = (saved: SavedView) => (
		<>
			{modified && (
				<Menu.Item
					leftSection={<IconDeviceFloppy size="1em" aria-hidden />}
					onClick={() => save({ id: saved.id, name: saved.name })}
				>
					{updateLabel(saved.name)}
				</Menu.Item>
			)}
			{onDelete && (
				<Menu.Item color="danger" leftSection={<IconTrash size="1em" aria-hidden />} onClick={() => remove(saved)}>
					{deleteLabel(saved.name)}
				</Menu.Item>
			)}
		</>
	);

	const chevron = pending ? <Loader size="1em" /> : <IconChevronDown size="1em" aria-hidden />;

	const tab = (saved: SavedView) =>
		saved === active && withActions ? (
			<Menu position="bottom-start">
				<Menu.Target>
					<Tabs.Tab value={String(saved.id)} rightSection={chevron}>
						{label(saved)}
					</Tabs.Tab>
				</Menu.Target>
				<Menu.Dropdown>{actions(saved)}</Menu.Dropdown>
			</Menu>
		) : (
			<Tabs.Tab value={String(saved.id)}>{label(saved)}</Tabs.Tab>
		);

	const overflow = (hidden: SavedView[]) => {
		const hiddenActive = hidden.find((saved) => saved === active);

		return (
			<Box>
				<Menu position="bottom-end">
					<Menu.Target>
						<Tabs.Tab value={hiddenActive ? String(hiddenActive.id) : moreTab} rightSection={chevron}>
							{hiddenActive ? label(hiddenActive) : moreLabel}
						</Tabs.Tab>
					</Menu.Target>
					<Menu.Dropdown>
						<ViewItems
							views={hidden}
							renderItem={(saved) => (
								<Menu.Item
									key={saved.id}
									rightSection={saved === active && <IconCheck size="1em" aria-hidden />}
									onClick={() => saved !== active && open(saved)}
								>
									{saved.name}
								</Menu.Item>
							)}
							searchPlaceholder={searchPlaceholder}
							nothingFoundLabel={nothingFoundLabel}
						/>
						{hiddenActive && withActions && (
							<>
								<Menu.Divider />
								{actions(hiddenActive)}
							</>
						)}
					</Menu.Dropdown>
				</Menu>
			</Box>
		);
	};

	return (
		<Group gap="xs" wrap="nowrap" {...getStyles("root")} {...others}>
			<Tabs
				value={active ? String(active.id) : allTab}
				onChange={(value) => {
					const saved = views.find((other) => String(other.id) === value);

					if (saved ? saved !== active : value === allTab && active) {
						open(saved);
					}
				}}
				activateTabWithKeyboard={false}
				miw={0}
			>
				<Tabs.List aria-label={viewsLabel} {...getStyles("list")}>
					<Tabs.Tab value={allTab}>{defaultLabel}</Tabs.Tab>
					<OverflowList<SavedView>
						data={views}
						gap="xs"
						getItemKey={(saved) => saved.id}
						renderItem={tab}
						renderOverflow={overflow}
						{...getStyles("overflow")}
					/>
				</Tabs.List>
			</Tabs>

			<Popover opened={naming} onDismiss={close} position="bottom-end" shadow="md" trapFocus>
				<Popover.Target>
					<Tooltip label={saveLabel} disabled={naming}>
						<ActionIcon aria-label={saveLabel} onClick={() => (naming ? close() : setNaming(true))}>
							<IconPlus size="1em" aria-hidden />
						</ActionIcon>
					</Tooltip>
				</Popover.Target>

				<Popover.Dropdown>
					<Stack
						component="form"
						gap="xs"
						onSubmit={(event) => {
							event.preventDefault();
							save({ name: name.trim() });
						}}
					>
						<TextInput
							data-autofocus
							label={nameLabel}
							value={name}
							error={failure}
							onChange={(event) => setName(event.currentTarget.value)}
						/>
						<Group justify="flex-end" gap="xs">
							<Button onClick={close}>{cancelLabel}</Button>
							<Button variant="filled" type="submit" loading={pending} disabled={name.trim() === ""}>
								{submitLabel}
							</Button>
						</Group>
					</Stack>
				</Popover.Dropdown>
			</Popover>

			{failure && !naming && (
				<Text c="danger" role="alert">
					{failure}
				</Text>
			)}
		</Group>
	);
});

SavedViews.classes = classes;
SavedViews.displayName = "mantine-blocks/SavedViews";
