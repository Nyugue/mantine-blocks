import { Skeleton, Stack } from "@mantine/core";
import { type FieldDefinition, FieldValue, type PageAction, PageHeader } from "mantine-blocks";
import {
	type RaRecord,
	ShowBase,
	type ShowBaseProps,
	useCreatePath,
	useFieldValue,
	useGetRecordRepresentation,
	useGetResourceLabel,
	useResourceDefinition,
	useShowContext,
} from "ra-core";
import { type ReactNode, use } from "react";
import { DefinitionsContext } from "./defineResource";
import { useRecordActions } from "./pageActions";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface ShowProps<RecordType extends RaRecord = any> extends Omit<ShowBaseProps<RecordType>, "render"> {
	/** @default the record's `recordRepresentation` */
	title?: ReactNode;
	/** Beside the title, with the record in context, such as a `StatusBadge` @default the definition's `status` field */
	status?: ReactNode;
	/** The header's buttons and links, or a function of the record that gives them, the last one as the page's main action @default Delete, Edit and the definition's `actions`, or Edit alone without a definition */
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

export function ShowView<RecordType extends RaRecord>({
	title,
	status,
	actions,
	children,
}: Pick<ShowProps<RecordType>, "title" | "status" | "actions" | "children">) {
	const { record, resource } = useShowContext<RecordType>();
	const getRecordRepresentation = useGetRecordRepresentation(resource);
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const { hasList } = useResourceDefinition({ resource });
	const definition = use(DefinitionsContext).find(({ name }) => name === resource);
	const recordActions = useRecordActions(definition, "show");

	if (!record) return <PageSkeleton />;

	const heading = title ?? getRecordRepresentation(record);
	const statusField = definition?.fields.find(({ name }) => name === definition.status);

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
				status={status === undefined && statusField ? <RecordValue field={statusField} /> : status}
				actions={
					actions === undefined ? recordActions(record) : typeof actions === "function" ? actions(record) : actions
				}
			/>
			{children}
		</Stack>
	);
}

function RecordValue({ field }: { field: FieldDefinition }) {
	return <FieldValue {...field} value={useFieldValue({ source: field.name })} />;
}

export function PageSkeleton() {
	return (
		<Stack aria-busy>
			<PageHeader title={<Skeleton h="1lh" w="16rem" />} />
			<Skeleton h="12rem" />
		</Stack>
	);
}
