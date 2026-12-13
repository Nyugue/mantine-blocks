import { Stack } from "@mantine/core";
import { type RaRecord, useGetMany, useGetResourceLabel, useListContext, useTranslate } from "ra-core";
import { Children, type ReactNode } from "react";
import { BulkButton } from "./BulkButton";
import { BulkDeleteButton } from "./BulkDeleteButton";
import { type ResourceDefinition, useDefinition } from "./defineResource";
import { isCommand, type ResourceCommand, startValues, useActionFields, useRunAction } from "./resourceActions";

export function ResourceBulkActions() {
	const definition = useDefinition("ResourceTable");
	const { selectedIds } = useListContext();
	const { data: records = [], isPending } = useGetMany(definition.name, { ids: selectedIds });

	return (
		<>
			<BulkDeleteButton />
			{Object.entries(definition.actions ?? {}).map(([name, action]) =>
				isCommand(action) ? (
					<BulkAction key={name} definition={definition} action={action} records={records} loading={isPending} />
				) : null,
			)}
		</>
	);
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

interface BulkActionProps {
	definition: ResourceDefinition;
	action: ResourceCommand;
	records: RaRecord[];
	loading: boolean;
}

function BulkAction({ definition, action, records, loading }: BulkActionProps) {
	const { onUnselectItems } = useListContext();
	const translate = useTranslate();
	const getResourceLabel = useGetResourceLabel();
	const actionFields = useActionFields(definition);
	const runAction = useRunAction(definition);
	const { label, icon: Icon, tone } = action;

	const available = records.filter((record) => !action.disabledReason?.(record));
	const reasons = records.map((record) => action.disabledReason?.(record)).filter(Boolean);
	const confirms = available.map((record) =>
		typeof action.confirm === "function" ? action.confirm(record) : action.confirm,
	);
	const fields = actionFields(action);

	const unavailable =
		available.length === 0 && !loading
			? reasons.length > 0
				? oneOf(reasons)
				: translate("ra.notification.item_doesnt_exist")
			: undefined;

	const confirm =
		typeof action.confirm === "function" && new Set(confirms).size > 1
			? translate("ra.message.bulk_update_content", {
					name: getResourceLabel(definition.name, 1),
					smart_count: available.length,
				})
			: confirms[0];

	return (
		<BulkButton
			label={label}
			icon={Icon && <Icon size="1em" />}
			tone={tone}
			loading={loading}
			disabledReason={unavailable}
			confirm={confirm}
			fields={fields}
			defaultValues={fields && agreed(available.map((record) => startValues(action, record)))}
			run={async (values) => {
				await runAction(action, available, values);
				onUnselectItems();
			}}
		/>
	);
}
