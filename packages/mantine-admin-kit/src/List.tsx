import { Stack } from "@mantine/core";
import { PageHeader } from "mantine-blocks";
import { ListBase, type ListBaseProps, type RaRecord, useListContext } from "ra-core";
import type { ReactNode } from "react";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface ListProps<RecordType extends RaRecord = any> extends Omit<ListBaseProps<RecordType>, "render"> {
	/** @default the resource's name, from the i18nProvider */
	title?: ReactNode;
}

/** A list page: loads the resource's records for the `DataTable` inside */
// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function List<RecordType extends RaRecord = any>({ title, children, ...props }: ListProps<RecordType>) {
	return (
		<ListBase<RecordType> {...props}>
			<ListView title={title}>{children}</ListView>
		</ListBase>
	);
}

function ListView({ title, children }: { title?: ReactNode; children?: ReactNode }) {
	const { defaultTitle } = useListContext();

	return (
		<Stack>
			<PageHeader title={title ?? defaultTitle} />
			{children}
		</Stack>
	);
}
