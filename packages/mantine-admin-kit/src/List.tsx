import { type Factory, genericFactory, Stack, useProps } from "@mantine/core";
import { type PageAction, PageHeader } from "mantine-blocks";
import {
	ListBase,
	type ListBaseProps,
	type RaRecord,
	useGetResourceLabel,
	useListContext,
	useResourceContext,
} from "ra-core";
import type { ReactNode } from "react";
import { useDefinitionOf } from "./defineResource";
import { PageFavorite } from "./favorites";
import { useCollectionActions, useCreateAction } from "./pageActions";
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

/** A list page: loads the resource's records for the `DataTable` inside */
export const List = genericFactory<ListFactory>((_props) => {
	"use memo";

	const { title, actions, sort, perPage, children, ...props } = useProps("ResourceList", defaultProps, _props);

	const definition = useDefinitionOf(useResourceContext(props));

	return (
		<ListBase sort={sort ?? definition?.sort} perPage={perPage} {...props}>
			<ListView title={title} actions={actions}>
				{children}
			</ListView>
		</ListBase>
	);
});

List.displayName = "mantine-admin-kit/List";

function ListView({ title, actions, children }: Pick<ListProps, "title" | "actions" | "children">) {
	const { defaultTitle, resource } = useListContext();
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const createAction = useCreateAction();
	const collectionActions = useCollectionActions();

	return (
		<Stack>
			<PageHeader
				title={title ?? defaultTitle}
				status={<PageFavorite label={getResourceLabel(resource, 2)} href={createPath({ resource, type: "list" })} />}
				actions={actions ?? [...collectionActions, ...createAction]}
			/>
			{children}
		</Stack>
	);
}
