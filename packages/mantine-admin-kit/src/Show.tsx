import { Skeleton, Stack } from "@mantine/core";
import { type PageAction, PageHeader } from "mantine-blocks";
import {
	type RaRecord,
	ShowBase,
	type ShowBaseProps,
	useCreatePath,
	useGetRecordRepresentation,
	useGetResourceLabel,
	useResourceDefinition,
	useShowContext,
} from "ra-core";
import type { ReactNode } from "react";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface ShowProps<RecordType extends RaRecord = any> extends Omit<ShowBaseProps<RecordType>, "render"> {
	/** @default the record's `recordRepresentation` */
	title?: ReactNode;
	/** Beside the title, with the record in context, such as a `StatusBadge` */
	status?: ReactNode;
	/** The header's buttons and links, or a function of the record that gives them, the last one as the page's main action */
	actions?: PageAction[] | ((record: RecordType) => PageAction[]);
}

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function Show<RecordType extends RaRecord = any>({
	title,
	status,
	actions,
	children,
	...props
}: ShowProps<RecordType>) {
	return (
		<ShowBase<RecordType> {...props}>
			<ShowView<RecordType> title={title} status={status} actions={actions}>
				{children}
			</ShowView>
		</ShowBase>
	);
}

function ShowView<RecordType extends RaRecord>({
	title,
	status,
	actions = [],
	children,
}: Pick<ShowProps<RecordType>, "title" | "status" | "actions" | "children">) {
	const { record, resource } = useShowContext<RecordType>();
	const getRecordRepresentation = useGetRecordRepresentation(resource);
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const { hasList } = useResourceDefinition({ resource });

	if (!record)
		return (
			<Stack aria-busy>
				<PageHeader title={<Skeleton h="1lh" w="16rem" />} />
				<Skeleton h="12rem" />
			</Stack>
		);

	const heading = title ?? getRecordRepresentation(record);

	return (
		<Stack>
			<PageHeader
				title={heading}
				breadcrumbs={
					hasList
						? [
								{ label: getResourceLabel(resource, 2), href: createPath({ resource, type: "list" }) },
								{ label: heading },
							]
						: undefined
				}
				status={status}
				actions={typeof actions === "function" ? actions(record) : actions}
			/>
			{children}
		</Stack>
	);
}
