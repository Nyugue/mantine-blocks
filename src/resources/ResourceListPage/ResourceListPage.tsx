import { type Factory, genericFactory, Stack, useProps } from "@mantine/core";
import type { ReactNode, Ref } from "react";
import { type PageAction, type PageBreadcrumb, PageHeader } from "../../components/PageHeader/PageHeader";
import { humanize } from "../../core/filters";
import { ResourceTable, type ResourceTableProps } from "../ResourceTable/ResourceTable";

export type ResourceListPageProps<Row = unknown> = Omit<ResourceTableProps<Row>, "resource" | "title" | "children"> & {
	/** The name the resource is registered under. Its fields are the table's columns and filters. */
	resource: string;
	/** @default the resource's name in words, such as "Customers" */
	title?: ReactNode;
	/** Under the title */
	description?: ReactNode;
	/** Above the title */
	breadcrumbs?: PageBreadcrumb[];
	/** The header's actions, the last one as the main button */
	actions?: PageAction[];
	/** Before the header's main action, such as a link to the form that creates a record */
	children?: ReactNode;
};

export type ResourceListPageFactory = Factory<{
	props: ResourceListPageProps;
	ref: HTMLTableElement;
	signature: <Row>(props: ResourceListPageProps<Row> & { ref?: Ref<HTMLTableElement> }) => React.JSX.Element;
}>;

export const ResourceListPage = genericFactory<ResourceListPageFactory>(<Row,>(_props: ResourceListPageProps<Row>) => {
	"use memo";

	const { resource, title, description, breadcrumbs, actions, children, ...others } = useProps(
		"ResourceListPage",
		null,
		_props,
	);

	return (
		<Stack gap="md">
			<PageHeader
				title={title ?? humanize(resource)}
				description={description}
				breadcrumbs={breadcrumbs}
				actions={actions}
			>
				{children}
			</PageHeader>
			<ResourceTable<Row> resource={resource} {...others} />
		</Stack>
	);
});

ResourceListPage.displayName = "mantine-blocks/ResourceListPage";
