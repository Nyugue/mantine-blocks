import { Stack } from "@mantine/core";
import { type PageAction, PageHeader } from "mantine-blocks";
import {
	EditBase,
	type EditBaseProps,
	type RaRecord,
	useEditContext,
	useGetRecordRepresentation,
	useResourceContext,
	useResourceDefinition,
	useTranslate,
} from "ra-core";
import type { ReactNode } from "react";
import { PageFavorite } from "./favorites";
import { useListLink, useRecordActions } from "./pageActions";
import { useRecordPage } from "./recent";
import { useSaved } from "./resourceActions";
import { recordRedirect, toRecord } from "./routes";
import { PageSkeleton } from "./Show";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface EditProps<RecordType extends RaRecord = any> extends Omit<EditBaseProps<RecordType>, "render"> {
	/** @default the record's `recordRepresentation` */
	title?: ReactNode;
	/** The header's buttons and links, or a function of the record and the built ones that gives them, so a page adds to them, the last one as the page's main action @default Delete and the definition's `actions`, when the resource has no show page */
	actions?: PageAction[] | ((record: RecordType, actions: PageAction[]) => PageAction[]);
	/** Where it goes once saved @default the record page, else the list */
	redirect?: EditBaseProps<RecordType>["redirect"];
	/** How it saves: "optimistic" shows the change at once, "undoable" also offers to undo it, "pessimistic" waits for the server @default "optimistic" */
	mutationMode?: EditBaseProps<RecordType>["mutationMode"];
}

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function Edit<RecordType extends RaRecord = any>({
	title,
	actions,
	redirect,
	mutationMode = "optimistic",
	children,
	...props
}: EditProps<RecordType>) {
	const { hasShow } = useResourceDefinition(props);
	const resource = useResourceContext(props) ?? "";
	const target = recordRedirect(redirect) ?? (hasShow ? toRecord("show") : "list");
	const onSuccess = useSaved(resource, "updated", target, mutationMode);

	return (
		<EditBase<RecordType>
			redirect={target}
			mutationMode={mutationMode}
			{...props}
			mutationOptions={{ onSuccess, ...props.mutationOptions }}
		>
			<EditView<RecordType> title={title} actions={actions}>
				{children}
			</EditView>
		</EditBase>
	);
}

function EditView<RecordType extends RaRecord>({
	title,
	actions,
	children,
}: Pick<EditProps<RecordType>, "title" | "actions" | "children">) {
	const { record, resource } = useEditContext<RecordType>();
	const { hasShow } = useResourceDefinition({ resource });
	const getRecordRepresentation = useGetRecordRepresentation(resource);
	const translate = useTranslate();
	const recordActions = useRecordActions("edit", actions);
	const page = useRecordPage(resource, record);
	const list = useListLink(resource);

	if (!record) {
		return <PageSkeleton />;
	}

	return (
		<Stack>
			{/* The link back names the record when it leads to its page, so the title needn't */}
			<PageHeader
				back={hasShow ? page : list}
				title={title ?? (hasShow ? translate("ra.action.edit") : getRecordRepresentation(record))}
				status={page && <PageFavorite {...page} />}
				actions={recordActions}
			/>
			{children}
		</Stack>
	);
}
