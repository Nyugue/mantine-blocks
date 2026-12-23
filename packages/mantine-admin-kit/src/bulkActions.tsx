import { Stack } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import type { BulkAction } from "mantine-blocks";
import {
	type RaRecord,
	type UseBulkDeleteControllerParams,
	useCanAccess,
	useDeleteMany,
	useGetMany,
	useListContext,
	useNotify,
	useResourceContext,
	useTranslate,
} from "ra-core";
import { Children, type ReactNode } from "react";
import { type ResourceDefinition, useResourceName } from "./defineResource";
import { useAllowedActions } from "./pageActions";
import { isCommand, type ResourceCommand, useActionForm, useNotifyDone } from "./resourceActions";

/** The Delete action of a `DataTable`'s `bulkActions`, empty when deleting isn't allowed. It asks first and its dialog waits for the server, unless given `mutationMode: "undoable"`, which offers to undo instead. */
export function useBulkDeleteAction(params: UseBulkDeleteControllerParams = {}): BulkAction[] {
	const resource = useResourceContext(params) ?? "";
	const { data, selectedIds, onUnselectItems } = useListContext();
	const notify = useNotify();
	const notifyDone = useNotifyDone(resource);
	const [deleteMany] = useDeleteMany();
	const mutationMode = params.mutationMode ?? "pessimistic";
	const undoable = mutationMode === "undoable";
	const { meta, ...mutationOptions } = params.mutationOptions ?? {};
	const { canAccess } = useCanAccess({ action: "delete", resource });
	const translate = useTranslate();
	const resourceName = useResourceName();
	const count = selectedIds.length;

	if (!canAccess) {
		return [];
	}

	return [
		{
			label: translate("ra.action.delete"),
			icon: <IconTrash size="1em" />,
			tone: "danger",
			...(!undoable && {
				title: translate("ra.message.bulk_delete_title", {
					name: resourceName(resource, count),
					smart_count: count,
				}),
				confirm: translate("ra.message.bulk_delete_content", {
					name: resourceName(resource, 1),
					smart_count: count,
				}),
			}),
			run: () =>
				deleteMany(
					resource,
					{ ids: selectedIds, meta },
					{
						mutationMode,
						// The dialog shows a failure, and an undoable delete has no dialog to wait in
						returnPromise: !undoable,
						onSuccess: () => {
							if (undoable) {
								notifyDone(
									"deleted",
									selectedIds.map((id) => data?.find((record) => record.id === id) ?? { id }),
									params.successMessage,
								);
							} else if (params.successMessage) {
								notify(params.successMessage, { type: "info", messageArgs: { smart_count: count } });
							}

							onUnselectItems(true);
						},
						...(undoable && {
							onError: (error: unknown) =>
								notify(error instanceof Error ? error.message : "ra.notification.http_error", { type: "error" }),
						}),
						...mutationOptions,
					},
				),
		},
	];
}

const oneOf = (nodes: ReactNode[]) => {
	const distinct = [...new Set(nodes)];

	return distinct.length === 1 ? (
		distinct[0]
	) : (
		<Stack gap={0}>
			{Children.map(distinct, (reason) => (
				<div>{reason}</div>
			))}
		</Stack>
	);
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
	const resourceName = useResourceName();
	const actionForm = useActionForm(definition);
	const deleteAction = useBulkDeleteAction();
	const allowed = useAllowedActions(
		definition.name,
		commands.map(([name]) => name),
		null,
	);

	const loading = fetching && isPending;
	const records = [...data.filter(({ id }) => selectedIds.includes(id)), ...fetched];

	const shownFor = (action: ResourceCommand) => records.filter((record) => !action.hidden?.(record));

	const toBulkAction = (action: ResourceCommand): BulkAction => {
		const available: RaRecord[] = [];
		const reasons: ReactNode[] = [];

		for (const record of shownFor(action)) {
			const reason = action.disabledReason?.(record);

			if (reason) {
				reasons.push(reason);
			} else {
				available.push(record);
			}
		}

		const form = actionForm(action, available);
		const asks = form.confirm !== undefined || form.fields !== undefined;
		let disabledReason: ReactNode;
		let confirm = form.confirm;

		if (available.length === 0 && !loading) {
			disabledReason = reasons.length > 0 ? oneOf(reasons) : translate("ra.notification.item_doesnt_exist");
		}

		if (asks && available.length > 0) {
			confirm = (
				<Stack gap="xs">
					<div>
						{available.length < records.length
							? translate("mantine-admin-kit.message.bulk_partial", {
									smart_count: records.length,
									available: available.length,
									name: resourceName(definition.name, records.length),
									_: "Applies to %{available} of the %{smart_count} selected %{name}.",
								})
							: translate("mantine-admin-kit.message.bulk_all", {
									smart_count: records.length,
									name: resourceName(definition.name, records.length),
									_: "Applies to the selected %{name}. |||| Applies to the %{smart_count} selected %{name}.",
								})}
					</div>
					{form.confirm !== undefined && <div>{form.confirm}</div>}
				</Stack>
			);
		}

		return {
			label: action.label,
			icon: action.icon,
			tone: action.tone,
			loading,
			disabledReason,
			...form,
			confirm,
			run: async (values) => {
				await form.run(values);
				onUnselectItems();
			},
		};
	};

	return [
		...(definition.delete === false ? [] : deleteAction),
		...commands
			.filter(([name, action]) => allowed(name) && (records.length === 0 || shownFor(action).length > 0))
			.map(([, action]) => toBulkAction(action)),
	];
}
