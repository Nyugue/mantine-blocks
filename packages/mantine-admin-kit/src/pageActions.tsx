import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import type { PageAction } from "mantine-blocks";
import {
	type RaRecord,
	useAuthProvider,
	useCanAccess,
	useCreatePath,
	useDeleteController,
	useRecordContext,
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

export function useAllowedActions(resource: string, names: string[], record: RaRecord | null | undefined) {
	const authProvider = useAuthProvider();
	const checked = Boolean(authProvider?.canAccess);
	const { data: allowed } = useQuery({
		queryKey: ["auth", "canAccess", { resource, actions: names, recordId: record?.id }],
		queryFn: async ({ signal }) => {
			const checks = await Promise.all(
				names.map((action) =>
					authProvider?.canAccess?.({
						resource,
						action,
						record: record ?? undefined,
						signal: authProvider.supportAbortSignal ? signal : undefined,
					}),
				),
			);

			return Object.fromEntries(names.map((name, index) => [name, checks[index] === true]));
		},
		enabled: checked && record !== undefined && names.length > 0,
	});

	return (name: string) => !checked || allowed?.[name] === true;
}

export function useRecordActions(definition: ResourceDefinition | undefined, page: "show" | "edit") {
	const resource = useResourceContext() as string;
	const { hasShow } = useResourceDefinition({ resource });
	const deleteAction = useDeleteAction();
	const editAction = useEditAction();
	const defined = definition ?? { name: resource, fields: [] };
	const actionFields = useActionFields(defined);
	const runAction = useRunAction(defined);
	const current = useRecordContext();
	const isAllowed = useAllowedActions(resource, Object.keys(definition?.actions ?? {}), current);

	return (record: RaRecord): PageAction[] => {
		const edit = page === "show" ? editAction(record) : [];

		if (!definition || (page === "edit" && hasShow)) return edit;

		return [
			...(definition.delete === false ? [] : deleteAction),
			...edit,
			...Object.entries(definition.actions ?? {})
				.filter(([name]) => isAllowed(name))
				.map(([name, action]): PageAction => {
					const { label, icon, tone } = action;
					const shared = {
						id: `${definition.name}.${name}`,
						label,
						icon,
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
