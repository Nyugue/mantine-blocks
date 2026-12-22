import { type Factory, genericFactory, Stack, useProps } from "@mantine/core";
import {
	type PageAction,
	PageHeader,
	SavedViews,
	useFieldTypes,
	useFormatSettings,
	type ViewControls,
	type ViewState,
} from "mantine-blocks";
import {
	InfiniteListBase,
	type InfiniteListBaseProps,
	ListBase,
	type ListBaseProps,
	type RaRecord,
	type SortPayload,
	useGetResourceLabel,
	useListContext,
	useResourceContext,
	useTranslate,
} from "ra-core";
import { type ReactNode, use, useMemo, useState } from "react";
import { ColumnsSlotContext, ListStorageKeyContext } from "./DataTable";
import { listColumns, type ResourceDefinition, useDefinitionOf } from "./defineResource";
import { PageFavorite } from "./favorites";
import { type FilterValues, toFilterState, toFilterValues } from "./filterValues";
import classes from "./List.module.css";
import { useCollectionActions, useCreateAction } from "./pageActions";
import { AdminPagesContext } from "./pages";
import { useCreatePath } from "./routes";
import { useViewPresets } from "./viewPresets";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface ListProps<RecordType extends RaRecord = any> extends Omit<ListBaseProps<RecordType>, "render"> {
	/** @default the resource's name, from the i18nProvider */
	title?: ReactNode;
	/** The header's buttons and links, the last one as the page's main action @default the definition's `collectionActions`, then a link to its create page */
	actions?: PageAction[];
	/** @default the definition's `sort` */
	sort?: ListBaseProps<RecordType>["sort"];
	/** @default 25 in pages, 50 at a time as the list scrolls */
	perPage?: number;
}

export type ListFactory = Factory<{
	props: ListProps;
	// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
	signature: <RecordType extends RaRecord = any>(props: ListProps<RecordType>) => ReactNode;
}>;

const idOrder: SortPayload = { field: "id", order: "ASC" };

type ListParams = Pick<ViewState, "search" | "where" | "sort" | "pageSize">;

interface ListDefaults {
	filter?: FilterValues;
	sort: SortPayload;
	perPage: number;
}

/** A list page: loads the resource's records for the `DataTable` inside, in pages or as it scrolls, as `Admin`'s `pagination` says */
export const List = genericFactory<ListFactory>((_props) => {
	"use memo";

	const props = useProps("ResourceList", {}, _props);
	const { pagination } = use(AdminPagesContext);

	return <ListPage infinite={pagination === "infinite"} {...props} />;
});

List.displayName = "mantine-admin-kit/List";

/** A list page that loads the next records as the end of its `DataTable` scrolls into view, whatever `Admin`'s `pagination` */
export const InfiniteList = genericFactory<ListFactory>((_props) => {
	"use memo";

	const props = useProps("ResourceList", {}, _props);

	return <ListPage infinite {...props} />;
});

InfiniteList.displayName = "mantine-admin-kit/InfiniteList";

function ListPage({
	infinite,
	title,
	actions,
	sort,
	// A load fills more than a screen, so one scroll rarely waits on the next
	perPage = infinite ? 50 : 25,
	queryOptions,
	children,
	...props
}: ListProps & { infinite: boolean }) {
	const definition = useDefinitionOf(useResourceContext(props));
	const defaults = {
		filter: props.filterDefaultValues,
		sort: sort ?? definition?.sort ?? idOrder,
		perPage,
	};

	const view = (
		<ListView title={title} actions={actions} definition={definition} defaults={defaults}>
			{children}
		</ListView>
	);

	return infinite ? (
		<InfiniteListBase
			sort={sort ?? definition?.sort}
			perPage={perPage}
			queryOptions={queryOptions as InfiniteListBaseProps["queryOptions"]}
			{...props}
		>
			{view}
		</InfiniteListBase>
	) : (
		<ListBase sort={sort ?? definition?.sort} perPage={perPage} queryOptions={queryOptions} {...props}>
			{view}
		</ListBase>
	);
}

function useListView(definition: ResourceDefinition | undefined, defaults: ListDefaults) {
	const [chosen, setChosen] = useState<string>();
	const [sent, setSent] = useState<{ params: ListParams; over: string }>();

	const { filterValues, setFilters, sort, setSort, page, perPage, setPerPage } = useListContext();
	const fieldType = useFieldTypes();
	const [{ currency }] = useFormatSettings();

	const listed = JSON.stringify([filterValues, sort, perPage]);

	if (sent && sent.over !== listed) {
		setSent(undefined);
	}

	const fields = definition?.fields.filter((field) => field.filterable) ?? [];
	const mapping = { fieldType, currency };
	const state: ViewState = {
		...toFilterState(filterValues, fields, mapping),
		sort: { field: sort.field, direction: sort.order === "DESC" ? "desc" : "asc" },
		pageSize: perPage,
		...sent?.params,
		page,
		view: chosen,
	};

	const view: Pick<ViewControls, "state" | "update" | "reset"> = {
		state,
		update: (change) => {
			const next = { ...state, ...change };
			const filtering = "search" in change || "where" in change;

			if (filtering) {
				setFilters(toFilterValues(next, filterValues, fields, mapping));
			}

			if (change.sort) {
				setSort({ field: change.sort.field, order: change.sort.direction === "desc" ? "DESC" : "ASC" });
			}

			if (change.pageSize !== undefined) {
				setPerPage(change.pageSize);
			}

			if (filtering || change.sort || change.pageSize !== undefined) {
				setSent({
					params: { search: next.search, where: next.where, sort: next.sort, pageSize: next.pageSize },
					over: listed,
				});
			}

			if ("view" in change) {
				setChosen(change.view);
			}
		},
		reset: () => {
			setFilters(defaults.filter ?? {});
			setSort(defaults.sort);
			setPerPage(defaults.perPage);
			setSent(undefined);
			setChosen(undefined);
		},
	};

	return view;
}

function ListView({
	title,
	actions,
	definition,
	defaults,
	children,
}: Pick<ListProps, "title" | "actions" | "children"> & {
	definition: ResourceDefinition | undefined;
	defaults: ListDefaults;
}) {
	const [columnsSlot, setColumnsSlot] = useState<HTMLElement | null>(null);

	const columnsSlotValue = useMemo(() => ({ slot: columnsSlot, setSlot: setColumnsSlot }), [columnsSlot]);

	const { defaultTitle, resource } = useListContext();
	const getResourceLabel = useGetResourceLabel();
	const translate = useTranslate();
	const createPath = useCreatePath();
	const createAction = useCreateAction();
	const collectionActions = useCollectionActions();
	const view = useListView(definition, defaults);
	const presets = useViewPresets(definition, defaults);

	const storageKey = `mantine-admin-kit.list.${resource}`;
	const columns = (definition ? listColumns(definition, "List") : []).map(({ field, hidden }) => ({
		accessor: field.name,
		defaultToggle: hidden ? false : undefined,
	}));

	return (
		<Stack gap="sm" className={classes.page}>
			<PageHeader
				className={classes.header}
				title={title ?? defaultTitle}
				status={<PageFavorite label={getResourceLabel(resource, 2)} href={createPath({ resource, type: "list" })} />}
				description={
					<SavedViews
						view={view}
						presets={presets}
						storageKey={storageKey}
						dataTable={{ columns, storageKey }}
						cancelLabel={translate("ra.action.cancel")}
						submitLabel={translate("ra.action.save")}
						errorMessage={translate("ra.notification.http_error")}
					/>
				}
				actions={actions ?? [...collectionActions, ...createAction]}
			/>
			<ListStorageKeyContext value={storageKey}>
				<ColumnsSlotContext value={columnsSlotValue}>{children}</ColumnsSlotContext>
			</ListStorageKeyContext>
		</Stack>
	);
}
