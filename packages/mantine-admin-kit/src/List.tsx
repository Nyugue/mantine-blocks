import { type Factory, genericFactory, Stack, useProps } from "@mantine/core";
import { type PageAction, PageHeader } from "mantine-blocks";
import {
	InfiniteListBase,
	type InfiniteListBaseProps,
	ListBase,
	type ListBaseProps,
	type RaRecord,
	useGetResourceLabel,
	useListContext,
	useResourceContext,
} from "ra-core";
import { type ReactNode, use } from "react";
import { useDefinitionOf } from "./defineResource";
import { PageFavorite } from "./favorites";
import classes from "./List.module.css";
import { useCollectionActions, useCreateAction } from "./pageActions";
import { AdminPagesContext } from "./pages";
import { useCreatePath } from "./routes";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface ListProps<RecordType extends RaRecord = any> extends Omit<ListBaseProps<RecordType>, "render"> {
	/** @default the resource's name, from the i18nProvider */
	title?: ReactNode;
	/** The header's buttons and links, the last one as the page's main action @default the definition's `collectionActions`, then a link to its create page */
	actions?: PageAction[];
	/** @default the definition's `sort` */
	sort?: ListBaseProps<RecordType>["sort"];
	/** @default 25 */
	perPage?: number;
}

export type ListFactory = Factory<{
	props: ListProps;
	// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
	signature: <RecordType extends RaRecord = any>(props: ListProps<RecordType>) => ReactNode;
}>;

const defaultProps = { perPage: 25 } satisfies Partial<ListProps>;

/** A list page: loads the resource's records for the `DataTable` inside, in pages or as it scrolls, as `Admin`'s `pagination` says */
export const List = genericFactory<ListFactory>((_props) => {
	"use memo";

	const props = useProps("ResourceList", defaultProps, _props);
	const { pagination } = use(AdminPagesContext);

	return <ListPage infinite={pagination === "infinite"} {...props} />;
});

List.displayName = "mantine-admin-kit/List";

/** A list page that loads the next records as the end of its `DataTable` scrolls into view, whatever `Admin`'s `pagination` */
export const InfiniteList = genericFactory<ListFactory>((_props) => {
	"use memo";

	const props = useProps("ResourceList", defaultProps, _props);

	return <ListPage infinite {...props} />;
});

InfiniteList.displayName = "mantine-admin-kit/InfiniteList";

function ListPage({
	infinite,
	title,
	actions,
	sort,
	queryOptions,
	children,
	...props
}: ListProps & { infinite: boolean }) {
	const definition = useDefinitionOf(useResourceContext(props));

	const view = (
		<ListView title={title} actions={actions}>
			{children}
		</ListView>
	);

	return infinite ? (
		<InfiniteListBase
			sort={sort ?? definition?.sort}
			queryOptions={queryOptions as InfiniteListBaseProps["queryOptions"]}
			{...props}
		>
			{view}
		</InfiniteListBase>
	) : (
		<ListBase sort={sort ?? definition?.sort} queryOptions={queryOptions} {...props}>
			{view}
		</ListBase>
	);
}

function ListView({ title, actions, children }: Pick<ListProps, "title" | "actions" | "children">) {
	const { defaultTitle, resource } = useListContext();
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const createAction = useCreateAction();
	const collectionActions = useCollectionActions();

	return (
		<Stack gap="sm" className={classes.page}>
			<PageHeader
				className={classes.header}
				title={title ?? defaultTitle}
				status={<PageFavorite label={getResourceLabel(resource, 2)} href={createPath({ resource, type: "list" })} />}
				actions={actions ?? [...collectionActions, ...createAction]}
			/>
			{children}
		</Stack>
	);
}
