import { Stack } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import type { BulkAction } from "mantine-blocks";
import {
	type RaRecord,
	type UseBulkDeleteControllerParams,
	useBulkDeleteController,
	useCanAccess,
	useGetMany,
	useGetResourceLabel,
	useListContext,
	useResourceContext,
	useTranslate,
} from "ra-core";
import { Children, type ReactNode } from "react";
import type { ResourceDefinition } from "./defineResource";
import { useAllowedActions } from "./pageActions";
import { isCommand, type ResourceCommand, useActionForm } from "./resourceActions";

/** The Delete action of a `DataTable`'s `bulkActions`, empty when deleting isn't allowed. It asks first under a `mutationMode` other than undoable. */
export function useBulkDeleteAction(params: UseBulkDeleteControllerParams = {}): BulkAction[] {
	const resource = useResourceContext(params) ?? "";
	const { handleDelete } = useBulkDeleteController(params);
	const { canAccess } = useCanAccess({ action: "delete", resource });
	const { selectedIds } = useListContext();
	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();
	const asks = (params.mutationMode ?? "undoable") !== "undoable";
	const count = selectedIds.length;

	if (!canAccess) {
		return [];
	}

	return [
		{
			label: translate("ra.action.delete"),
			icon: <IconTrash size="1em" />,
			tone: "danger",
			...(asks && {
				title: translate("ra.message.bulk_delete_title", {
					name: getResourceLabel(resource, count),
					smart_count: count,
				}),
				confirm: translate("ra.message.bulk_delete_content", {
					name: getResourceLabel(resource, 1),
					smart_count: count,
				}),
			}),
			run: handleDelete,
		},
	];
}

const oneOf = (nodes: ReactNode[]) => {
	const distinct = [...new Set(nodes)];

	return distinct.length === 1 ? distinct[0] : <Stack gap={0}>{Children.toArray(distinct)}</Stack>;
};

export function useResourceBulkActions(definition: ResourceDefinition): BulkAction[] {
	const { data = [], selectedIds, onUnselectItems } = useListContext<RaRecord>();
	const commands = Object.entries(definition.actions ?? {}).filter((entry): entry is [string, ResourceCommand] =>
		isCommand(entry[1]),
	);
	const missing = selectedIds.filter((id) => !data.some((record) => record.id === id));
	const fetching = commands.length > 0 && missing.length > 0;
	const { data: fetched = [], isPending } = useGetMany<RaRecord>(
		definition.name,
		{ ids: missing },
		{ enabled: fetching },
	);
	const translate = useTranslate();
	const actionForm = useActionForm(definition);
	const deleteAction = useBulkDeleteAction();
	const allowed = useAllowedActions(
		definition.name,
		commands.map(([name]) => name),
		null,
	);

	const loading = fetching && isPending;
	const records = [...data.filter(({ id }) => selectedIds.includes(id)), ...fetched];

	const toBulkAction = (action: ResourceCommand): BulkAction => {
		const available: RaRecord[] = [];
		const reasons: ReactNode[] = [];

		for (const record of records) {
			const reason = action.disabledReason?.(record);

			if (reason) {
				reasons.push(reason);
			} else {
				available.push(record);
			}
		}

		const form = actionForm(action, available);
		let disabledReason: ReactNode;

		if (available.length === 0 && !loading) {
			disabledReason = reasons.length > 0 ? oneOf(reasons) : translate("ra.notification.item_doesnt_exist");
		}

		return {
			label: action.label,
			icon: action.icon,
			tone: action.tone,
			loading,
			disabledReason,
			...form,
			run: async (values) => {
				await form.run(values);
				onUnselectItems();
			},
		};
	};

	return [
		...(definition.delete === false ? [] : deleteAction),
		...commands.filter(([name]) => allowed(name)).map(([, action]) => toBulkAction(action)),
	];
}
