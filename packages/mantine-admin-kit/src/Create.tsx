import { Stack } from "@mantine/core";
import { PageHeader } from "mantine-blocks";
import {
	CreateBase,
	type CreateBaseProps,
	type RaRecord,
	useCreateContext,
	useGetResourceLabel,
	useResourceDefinition,
} from "ra-core";
import type { ReactNode } from "react";
import { toRecord, useCreatePath } from "./routes";

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export interface CreateProps<RecordType extends Omit<RaRecord, "id"> = any>
	extends Omit<CreateBaseProps<RecordType>, "render"> {
	/** @default `ra.page.create` from the i18nProvider, such as "Create Customer" */
	title?: ReactNode;
	/** Where it goes once saved @default the record page, else its edit page, else the list */
	redirect?: CreateBaseProps<RecordType>["redirect"];
}

function pageAfterSaving(hasShow: boolean | undefined, hasEdit: boolean | undefined): "show" | "edit" | "list" {
	if (hasShow) {
		return "show";
	}

	return hasEdit ? "edit" : "list";
}

// biome-ignore lint/suspicious/noExplicitAny: ra-core's default record type
export function Create<RecordType extends Omit<RaRecord, "id"> = any>({
	title,
	redirect,
	children,
	...props
}: CreateProps<RecordType>) {
	const { hasShow, hasEdit } = useResourceDefinition(props);

	const page = pageAfterSaving(hasShow, hasEdit);

	return (
		<CreateBase<RecordType> redirect={redirect ?? (page === "list" ? "list" : toRecord(page))} {...props}>
			<CreateView title={title}>{children}</CreateView>
		</CreateBase>
	);
}

function CreateView({ title, children }: Pick<CreateProps, "title" | "children">) {
	const { defaultTitle, resource } = useCreateContext();
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();
	const { hasList } = useResourceDefinition({ resource });
	const heading = title ?? defaultTitle;

	return (
		<Stack>
			<PageHeader
				title={heading}
				breadcrumbs={
					hasList && resource
						? [
								{ label: getResourceLabel(resource, 2), href: createPath({ resource, type: "list" }) },
								{ label: heading },
							]
						: undefined
				}
			/>
			{children}
		</Stack>
	);
}
