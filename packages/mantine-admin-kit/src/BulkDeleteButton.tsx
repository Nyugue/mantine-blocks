import { IconTrash } from "@tabler/icons-react";
import {
	type UseBulkDeleteControllerParams,
	useBulkDeleteController,
	useCanAccess,
	useGetResourceLabel,
	useListContext,
	useResourceContext,
	useTranslate,
} from "ra-core";
import { BulkButton } from "./BulkButton";

export interface BulkDeleteButtonProps extends UseBulkDeleteControllerParams {
	/** @default `ra.action.delete` from the i18nProvider */
	label?: string;
}

export function BulkDeleteButton({ label, ...props }: BulkDeleteButtonProps) {
	const { handleDelete } = useBulkDeleteController(props);
	const { selectedIds } = useListContext();
	const resource = useResourceContext(props);
	const { canAccess } = useCanAccess({ action: "delete", resource });
	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();
	const undoable = (props.mutationMode ?? "undoable") === "undoable";
	const count = selectedIds.length;

	if (!canAccess) return null;

	return (
		<BulkButton
			label={label ?? translate("ra.action.delete")}
			icon={<IconTrash size="1em" />}
			tone="danger"
			title={
				undoable
					? undefined
					: translate("ra.message.bulk_delete_title", {
							name: getResourceLabel(resource ?? "", count),
							smart_count: count,
						})
			}
			confirm={
				undoable
					? undefined
					: translate("ra.message.bulk_delete_content", {
							name: getResourceLabel(resource ?? "", 1),
							smart_count: count,
						})
			}
			run={handleDelete}
		/>
	);
}
