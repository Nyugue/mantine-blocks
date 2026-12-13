import { Stack } from "@mantine/core";
import { type PageAction, PageHeader } from "mantine-blocks";
import { ListBase, type ListBaseProps, type RaRecord, useListContext } from "ra-core";
import type { ReactNode } from "react";
import { useCreateAction } from "./pageActions";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface ListProps<RecordType extends RaRecord = any> extends Omit<ListBaseProps<RecordType>, "render"> {
	/** @default the resource's name, from the i18nProvider */
	title?: ReactNode;
	/** The header's buttons and links, the last one as the page's main action @default a link to its create page */
	actions?: PageAction[];
}

/** A list page: loads the resource's records for the `DataTable` inside */
// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function List<RecordType extends RaRecord = any>({ title, actions, children, ...props }: ListProps<RecordType>) {
	return (
		<ListBase<RecordType> {...props}>
			<ListView title={title} actions={actions}>
				{children}
			</ListView>
		</ListBase>
	);
}

function ListView({ title, actions, children }: Pick<ListProps, "title" | "actions" | "children">) {
	const { defaultTitle } = useListContext();
	const createAction = useCreateAction();

	return (
		<Stack>
			<PageHeader title={title ?? defaultTitle} actions={actions ?? createAction} />
			{children}
		</Stack>
	);
}
