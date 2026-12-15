import { Stack } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import type { BulkAction } from "mantine-blocks";
import {
	type RaRecord,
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
import { isCommand, type ResourceCommand, startValues, useActionFields, useRunAction } from "./resourceActions";

export function useBulkDeleteAction(): BulkAction[] {
	const resource = useResourceContext() ?? "";
	const { handleDelete } = useBulkDeleteController({});
	const { canAccess } = useCanAccess({ action: "delete", resource });
	const translate = useTranslate();

	if (!canAccess) return [];

	return [
		{
			label: translate("ra.action.delete"),
			icon: <IconTrash size="1em" />,
			tone: "danger",
			run: handleDelete,
		},
	];
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const agreed = (values: Record<string, unknown>[]) =>
	Object.fromEntries(
		Object.entries(values[0] ?? {}).filter(([key, value]) => values.every((other) => same(other[key], value))),
	);

const oneOf = (nodes: ReactNode[]) => {
	const distinct = [...new Set(nodes)];

	return distinct.length === 1 ? distinct[0] : <Stack gap={0}>{Children.toArray(distinct)}</Stack>;
};

export function useResourceBulkActions(definition: ResourceDefinition): BulkAction[] {
	const { selectedIds, onUnselectItems } = useListContext();
	const { data: records = [], isPending } = useGetMany(definition.name, { ids: selectedIds });
	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();
	const actionFields = useActionFields(definition);
	const runAction = useRunAction(definition);
	const deleteAction = useBulkDeleteAction();
	const commands = Object.entries(definition.actions ?? {}).filter((entry): entry is [string, ResourceCommand] =>
		isCommand(entry[1]),
	);
	const allowed = useAllowedActions(
		definition.name,
		commands.map(([name]) => name),
		null,
	);

	const toBulkAction = (action: ResourceCommand): BulkAction => {
		const available = records.filter((record: RaRecord) => !action.disabledReason?.(record));
		const reasons = records.map((record: RaRecord) => action.disabledReason?.(record)).filter(Boolean);
		const confirms = available.map((record) =>
			typeof action.confirm === "function" ? action.confirm(record) : action.confirm,
		);
		const fields = actionFields(action);
		const unavailable =
			available.length === 0 && !isPending
				? reasons.length > 0
					? oneOf(reasons)
					: translate("ra.notification.item_doesnt_exist")
				: undefined;

		return {
			label: action.label,
			icon: action.icon,
			tone: action.tone,
			loading: isPending,
			disabledReason: unavailable,
			confirm:
				typeof action.confirm === "function" && new Set(confirms).size > 1
					? translate("ra.message.bulk_update_content", {
							name: getResourceLabel(definition.name, 1),
							smart_count: available.length,
						})
					: confirms[0],
			fields,
			defaultValues: fields && agreed(available.map((record) => startValues(action, record))),
			run: async (values) => {
				await runAction(action, available, values);
				onUnselectItems();
			},
		};
	};

	return [
		...(definition.delete === false ? [] : deleteAction),
		...commands.filter(([name]) => allowed(name)).map(([, action]) => toBulkAction(action)),
	];
}
