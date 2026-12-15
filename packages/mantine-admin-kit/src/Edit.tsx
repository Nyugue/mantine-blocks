import { Stack } from "@mantine/core";
import { type PageAction, type PageBreadcrumb, PageHeader } from "mantine-blocks";
import {
	EditBase,
	type EditBaseProps,
	type RaRecord,
	useCreatePath,
	useEditContext,
	useGetRecordRepresentation,
	useGetResourceLabel,
	useResourceDefinition,
	useTranslate,
} from "ra-core";
import { type ReactNode, use } from "react";
import { DefinitionsContext } from "./defineResource";
import { useRecordActions } from "./pageActions";
import { PageSkeleton } from "./Show";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface EditProps<RecordType extends RaRecord = any> extends Omit<EditBaseProps<RecordType>, "render"> {
	/** @default the record's `recordRepresentation` */
	title?: ReactNode;
	/** The header's buttons and links, or a function of the record that gives them, the last one as the page's main action @default Delete and the definition's `actions`, when the resource has no show page */
	actions?: PageAction[] | ((record: RecordType) => PageAction[]);
	/** Where it goes once saved @default the record page, else the list */
	redirect?: EditBaseProps<RecordType>["redirect"];
}

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function Edit<RecordType extends RaRecord = any>({
	title,
	actions,
	redirect,
	children,
	...props
}: EditProps<RecordType>) {
	const { hasShow } = useResourceDefinition(props);

	return (
		<EditBase<RecordType> redirect={redirect ?? (hasShow ? "show" : "list")} {...props}>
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
	const translate = useTranslate();
	const getRecordRepresentation = useGetRecordRepresentation(resource);
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const { hasList, hasShow } = useResourceDefinition({ resource });
	const recordActions = useRecordActions(
		use(DefinitionsContext).find(({ name }) => name === resource),
		"edit",
	);

	if (!record) return <PageSkeleton />;

	const heading = title ?? getRecordRepresentation(record);
	const trail: PageBreadcrumb[] = [
		...(hasList ? [{ label: getResourceLabel(resource, 2), href: createPath({ resource, type: "list" }) }] : []),
		...(hasShow ? [{ label: heading, href: createPath({ resource, id: record.id, type: "show" }) }] : []),
	];

	return (
		<Stack>
			<PageHeader
				title={heading}
				breadcrumbs={trail.length > 0 ? [...trail, { label: translate("ra.action.edit") }] : undefined}
				actions={
					actions === undefined ? recordActions(record) : typeof actions === "function" ? actions(record) : actions
				}
			/>
			{children}
		</Stack>
	);
}
