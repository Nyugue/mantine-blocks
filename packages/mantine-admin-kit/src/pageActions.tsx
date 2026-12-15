import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import type { PageAction } from "mantine-blocks";
import {
	type RaRecord,
	useCanAccess,
	useCreatePath,
	useDeleteController,
	useResourceContext,
	useResourceDefinition,
	useTranslate,
} from "ra-core";
import type { ResourceDefinition } from "./defineResource";
import { isCommand, startValues, useActionFields, useRunAction } from "./resourceActions";

export function useCreateAction(): PageAction[] {
	const resource = useResourceContext() as string;
	const { hasCreate } = useResourceDefinition({ resource });
	const { canAccess } = useCanAccess({ action: "create", resource, enabled: hasCreate });
	const translate = useTranslate();
	const createPath = useCreatePath();

	if (!hasCreate || !canAccess) return [];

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
	const { canAccess } = useCanAccess({ action: "edit", resource, enabled: hasEdit });
	const translate = useTranslate();
	const createPath = useCreatePath();

	return (record: RaRecord): PageAction[] =>
		hasEdit && canAccess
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

export function useDeleteAction(): PageAction[] {
	const resource = useResourceContext() as string;
	const { canAccess } = useCanAccess({ action: "delete", resource });
	const translate = useTranslate();
	const { handleDelete } = useDeleteController({ resource });

	if (!canAccess) return [];

	return [
		{
			id: `${resource}.delete`,
			label: translate("ra.action.delete"),
			icon: <IconTrash size="1em" />,
			tone: "danger",
			run: handleDelete,
		},
	];
}

export function useRecordPage(resource: string) {
	const { hasShow, hasEdit } = useResourceDefinition({ resource });
	const { canAccess: canShow } = useCanAccess({ action: "show", resource, enabled: hasShow });
	const { canAccess: canEdit } = useCanAccess({ action: "edit", resource, enabled: hasEdit });

	return hasShow && canShow ? "show" : hasEdit && canEdit ? "edit" : undefined;
}

export function useRecordActions(definition: ResourceDefinition | undefined, page: "show" | "edit") {
	const resource = useResourceContext() as string;
	const { hasShow } = useResourceDefinition({ resource });
	const deleteAction = useDeleteAction();
	const editAction = useEditAction();
	const defined = definition ?? { name: resource, fields: [] };
	const actionFields = useActionFields(defined);
	const runAction = useRunAction(defined);

	return (record: RaRecord): PageAction[] => {
		const edit = page === "show" ? editAction(record) : [];

		if (!definition || (page === "edit" && hasShow)) return edit;

		return [
			...deleteAction,
			...edit,
			...Object.entries(definition.actions ?? {}).map(([name, action]): PageAction => {
				const { label, icon: Icon, tone } = action;
				const shared = {
					id: `${definition.name}.${name}`,
					label,
					icon: Icon && <Icon size="1em" />,
					tone,
					disabledReason: action.disabledReason?.(record),
				};

				if (!isCommand(action)) return { ...shared, href: action.href(record), target: action.target };

				const fields = actionFields(action);

				return {
					...shared,
					confirm: typeof action.confirm === "function" ? action.confirm(record) : action.confirm,
					fields,
					defaultValues: fields && startValues(action, record),
					run: (values: Record<string, unknown>) => runAction(action, [record], values),
				};
			}),
		];
	};
}
