import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import type { PageAction } from "mantine-blocks";
import {
	type RaRecord,
	useAuthProvider,
	useCanAccess,
	useDataProvider,
	useDelete,
	useGetRecordRepresentation,
	useGetResourceLabel,
	useNotify,
	useRecordContext,
	useRedirect,
	useRefresh,
	useResourceContext,
	useResourceDefinition,
	useTranslate,
	useUnselect,
} from "ra-core";
import { useDefinitionOf, useResourceName } from "./defineResource";
import { representationText } from "./record";
import { isCommand, useActionFields, useActionForm } from "./resourceActions";
import { useCreatePath } from "./routes";

export function useCreateAction(): PageAction[] {
	const resource = useResourceContext() as string;
	const { hasCreate } = useResourceDefinition({ resource });
	const { canAccess } = useCanAccess({ action: "create", resource, enabled: hasCreate });
	const translate = useTranslate();
	const createPath = useCreatePath();

	if (!hasCreate || !canAccess) {
		return [];
	}

	return [
		{
			id: `${resource}.create`,
			label: translate("ra.action.create"),
			icon: <IconPlus size="1em" />,
			href: createPath({ resource, type: "create" }),
		},
	];
}

export function useListLink(resource: string) {
	const { hasList } = useResourceDefinition({ resource });
	const { canAccess } = useCanAccess({ action: "list", resource, enabled: hasList });
	const getResourceLabel = useGetResourceLabel();
	const createPath = useCreatePath();

	return hasList && canAccess
		? { label: getResourceLabel(resource, 2), href: createPath({ resource, type: "list" }) }
		: undefined;
}

export function useCollectionActions(): PageAction[] {
	const resource = useResourceContext() as string;
	const definition = useDefinitionOf(resource);
	const actions = Object.entries(definition?.collectionActions ?? {});
	const isAllowed = useAllowedActions(
		resource,
		actions.map(([name]) => name),
		null,
	);
	const actionFields = useActionFields(definition ?? { name: resource, fields: [] });
	const dataProvider = useDataProvider();
	const notify = useNotify();
	const refresh = useRefresh();

	return actions
		.filter(([name]) => isAllowed(name))
		.map(([name, action]): PageAction => {
			const { label, icon, tone } = action;
			const shared = { id: `${resource}.${name}`, label, icon, tone };

			if (action.href !== undefined) {
				return { ...shared, href: action.href, target: action.target };
			}

			return {
				...shared,
				confirm: action.confirm,
				cancelLabel: action.cancelLabel,
				fields: actionFields(action),
				defaultValues: action.defaultValues,
				run: async (values: Record<string, unknown> = {}) => {
					await action.run({ dataProvider, values });
					refresh();

					if (action.successMessage) {
						notify(action.successMessage, { type: "info" });
					}
				},
			};
		});
}

export function useEditAction(enabled: boolean) {
	const resource = useResourceContext() as string;
	const { hasEdit } = useResourceDefinition({ resource });
	const { canAccess } = useCanAccess({ action: "edit", resource, enabled: enabled && hasEdit });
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

export function useDeleteAction(enabled: boolean): PageAction[] {
	const resource = useResourceContext() as string;
	const record = useRecordContext();
	const { canAccess } = useCanAccess({ action: "delete", resource, enabled });
	const translate = useTranslate();
	const resourceName = useResourceName();
	const getRecordRepresentation = useGetRecordRepresentation(resource);
	const unselect = useUnselect(resource);
	const redirect = useRedirect();
	const [deleteOne] = useDelete();

	if (!canAccess || !record) {
		return [];
	}

	return [
		{
			id: `${resource}.delete`,
			label: translate("ra.action.delete"),
			icon: <IconTrash size="1em" />,
			tone: "danger",
			title: translate("ra.message.delete_title", {
				name: resourceName(resource, 1),
				recordRepresentation: representationText(getRecordRepresentation(record), `#${record.id}`),
			}),
			confirm: translate("ra.message.delete_content", { name: resourceName(resource, 1) }),
			run: () =>
				deleteOne(
					resource,
					{ id: record.id, previousData: record },
					{
						mutationMode: "pessimistic",
						returnPromise: true,
						onSuccess: () => {
							unselect([record.id], true);
							redirect("list", resource);
						},
					},
				),
		},
	];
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

export function useRecordPage(resource: string) {
	const { hasShow, hasEdit } = useResourceDefinition({ resource });
	const pages = [...(hasShow ? ["show" as const] : []), ...(hasEdit ? ["edit" as const] : [])];
	const allowed = useAllowedActions(resource, pages, null);

	return pages.find(allowed);
}

export function useRecordActions<RecordType extends RaRecord>(
	page: "show" | "edit",
	actions: PageAction[] | ((record: RecordType, actions: PageAction[]) => PageAction[]) | undefined,
): PageAction[] {
	const resource = useResourceContext() as string;
	const record = useRecordContext<RecordType>();
	const definition = useDefinitionOf(resource);
	const { hasShow } = useResourceDefinition({ resource });
	const adds = !Array.isArray(actions);
	const built = adds && definition !== undefined && (page === "show" || !hasShow);
	const deleteAction = useDeleteAction(built && definition.delete !== false);
	const editAction = useEditAction(adds && page === "show");
	const actionForm = useActionForm(definition ?? { name: resource, fields: [] });
	const isAllowed = useAllowedActions(resource, Object.keys(definition?.actions ?? {}), built ? record : undefined);

	if (!record) {
		return [];
	}

	if (Array.isArray(actions)) {
		return actions;
	}

	const edit = page === "show" ? editAction(record) : [];
	const defaults = built
		? [
				// Delete folds into the header's menu first, and Edit stays at the end, where the eye lands
				...(definition.delete === false ? [] : deleteAction),
				...Object.entries(definition.actions ?? {})
					.filter(([name, action]) => isAllowed(name) && !action.hidden?.(record))
					.map(([name, action]): PageAction => {
						const { label, icon, tone } = action;
						const shared = {
							id: `${definition.name}.${name}`,
							label,
							icon,
							tone,
							disabledReason: action.disabledReason?.(record),
						};

						if (!isCommand(action)) {
							return { ...shared, href: action.href(record), target: action.target };
						}

						return { ...shared, ...actionForm(action, [record]) };
					}),
				...edit,
			]
		: edit;

	return actions ? actions(record, defaults) : defaults;
}
