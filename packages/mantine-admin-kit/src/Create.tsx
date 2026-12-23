import { Stack } from "@mantine/core";
import { PageHeader } from "mantine-blocks";
import {
	CreateBase,
	type CreateBaseProps,
	type RaRecord,
	useCreateContext,
	useResourceContext,
	useResourceDefinition,
} from "ra-core";
import type { ReactNode } from "react";
import { useListLink } from "./pageActions";
import { useSaved } from "./resourceActions";
import { recordRedirect, toRecord } from "./routes";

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
	const resource = useResourceContext(props) ?? "";
	const page = pageAfterSaving(hasShow, hasEdit);
	const target = recordRedirect(redirect) ?? (page === "list" ? "list" : toRecord(page));
	const onSuccess = useSaved(resource, "created", target, props.mutationMode);

	return (
		<CreateBase<RecordType> redirect={target} {...props} mutationOptions={{ onSuccess, ...props.mutationOptions }}>
			<CreateView title={title}>{children}</CreateView>
		</CreateBase>
	);
}

function CreateView({ title, children }: Pick<CreateProps, "title" | "children">) {
	const { defaultTitle, resource } = useCreateContext();
	const back = useListLink(resource);

	return (
		<Stack>
			<PageHeader back={back} title={title ?? defaultTitle} />
			{children}
		</Stack>
	);
}
