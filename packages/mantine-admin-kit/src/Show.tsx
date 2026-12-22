import { Skeleton, Stack } from "@mantine/core";
import { DetailPage, type FieldDefinition, FieldValue, type PageAction, PageHeader } from "mantine-blocks";
import {
	type RaRecord,
	ShowBase,
	type ShowBaseProps,
	useFieldValue,
	useGetRecordRepresentation,
	usePrevNextController,
	useShowContext,
} from "ra-core";
import type { ReactNode } from "react";
import { useDefinitionOf } from "./defineResource";
import { PageFavorite } from "./favorites";
import { useListLink, useRecordActions } from "./pageActions";
import { useRecordPage } from "./recent";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface ShowProps<RecordType extends RaRecord = any> extends Omit<ShowBaseProps<RecordType>, "render"> {
	/** @default the record's `recordRepresentation` */
	title?: ReactNode;
	/** Beside the title, with the record in context, such as a `StatusBadge` @default the definition's `status` field */
	status?: ReactNode;
	/** The header's buttons and links, or a function of the record and the built ones that gives them, so a page adds to them, the last one as the page's main action @default Delete, Edit and the definition's `actions`, or Edit alone without a definition */
	actions?: PageAction[] | ((record: RecordType, actions: PageAction[]) => PageAction[]);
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
	aside,
	children,
}: Pick<ShowProps<RecordType>, "title" | "status" | "actions" | "children"> & { aside?: ReactNode }) {
	const { record, resource } = useShowContext<RecordType>();
	const getRecordRepresentation = useGetRecordRepresentation(resource);
	const definition = useDefinitionOf(resource);
	const recordActions = useRecordActions("show", actions);
	const page = useRecordPage(resource, record);
	const back = useListLink(resource);
	const steps = usePrevNextController({
		// ra-core's edit address is the kit's record page: its show address would redirect, remounting the page
		linkType: "edit",
		sort: definition?.sort,
		queryOptions: { enabled: back !== undefined },
	});

	if (!record) {
		return <PageSkeleton />;
	}

	const heading = title ?? getRecordRepresentation(record);
	const statusField = definition?.fields.find(({ name }) => name === definition.status);

	return (
		<DetailPage
			back={back}
			title={heading}
			status={
				<>
					{status === undefined && statusField ? <RecordValue field={statusField} /> : status}
					{page && <PageFavorite {...page} />}
				</>
			}
			actions={recordActions}
			recordPosition={
				steps.index === undefined || steps.total === undefined ? undefined : { index: steps.index, total: steps.total }
			}
			previousHref={steps.hasPrev ? steps.prevPath : undefined}
			nextHref={steps.hasNext ? steps.nextPath : undefined}
			aside={aside}
		>
			{children}
		</DetailPage>
	);
}

function RecordValue({ field }: { field: FieldDefinition }) {
	return <FieldValue {...field} value={useFieldValue({ source: field.name })} />;
}

export function PageSkeleton() {
	return (
		<Stack aria-busy>
			<PageHeader title={<Skeleton h="1lh" w="40%" />} />
			<Skeleton h="1lh" />
			<Skeleton h="1lh" w="70%" />
			<Skeleton h="1lh" w="50%" />
		</Stack>
	);
}
