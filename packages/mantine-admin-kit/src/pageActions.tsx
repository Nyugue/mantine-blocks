import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import type { PageAction } from "mantine-blocks";
import {
	type RaRecord,
	useCreatePath,
	useDeleteController,
	useResourceContext,
	useResourceDefinition,
	useTranslate,
} from "ra-core";

export function useCreateAction(): PageAction[] {
	const resource = useResourceContext() as string;
	const { hasCreate } = useResourceDefinition({ resource });
	const translate = useTranslate();
	const createPath = useCreatePath();

	if (!hasCreate) return [];

	return [
		{
			id: `${resource}.create`,
			label: translate("ra.action.create"),
			icon: <IconPlus size="1em" />,
			href: createPath({ resource, type: "create" }),
		},
	];
}

export function useEditAction() {
	const resource = useResourceContext() as string;
	const { hasEdit } = useResourceDefinition({ resource });
	const translate = useTranslate();
	const createPath = useCreatePath();

	return (record: RaRecord): PageAction[] =>
		hasEdit
			? [
					{
						id: `${resource}.edit`,
						label: translate("ra.action.edit"),
						icon: <IconPencil size="1em" />,
						href: createPath({ resource, id: record.id, type: "edit" }),
					},
				]
			: [];
}

export function useDeleteAction(): PageAction {
	const resource = useResourceContext() as string;
	const translate = useTranslate();
	const { handleDelete } = useDeleteController({ resource });

	return {
		id: `${resource}.delete`,
		label: translate("ra.action.delete"),
		icon: <IconTrash size="1em" />,
		tone: "danger",
		run: handleDelete,
	};
}
