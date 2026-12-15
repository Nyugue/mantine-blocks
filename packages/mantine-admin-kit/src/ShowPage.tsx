import { type FieldDefinition, FieldValue, type PageAction, Panel } from "mantine-blocks";
import {
	type RaRecord,
	ReferenceManyFieldBase,
	ShowBase,
	useFieldValue,
	useGetResourceLabel,
	useRecordContext,
} from "ra-core";
import { use } from "react";
import { DefinitionsContext, type ResourceDefinition, useDefinition } from "./defineResource";
import { useDeleteAction, useEditAction } from "./pageActions";
import { ResourceDetails } from "./ResourceDetails";
import { ResourceTable } from "./ResourceTable";
import { valueAt } from "./record";
import { isCommand, startValues, useActionFields, useRunAction } from "./resourceActions";
import { ShowView } from "./Show";

export function ShowPage() {
	return (
		<ShowBase>
			<RecordPage />
		</ShowBase>
	);
}

function RecordPage() {
	const definition = useDefinition("Admin");
	const definitions = use(DefinitionsContext);
	const record = useRecordContext();
	const getResourceLabel = useGetResourceLabel();
	const actions = useRecordActions(definition);

	const status = definition.fields.find(({ name }) => name === definition.status);
	const inHeader = [definition.title, definition.status].filter((name) => typeof name === "string");
	const hasDetails = definition.fields.some(({ name }) => !inHeader.includes(name) && !empty(valueAt(record, name)));
	const pointing = definitions.flatMap((other) =>
		other.fields
			.filter(({ type, resource }) => type === "relation" && resource === definition.name)
			.map((field) => ({ other, field })),
	);

	return (
		<ShowView status={status && <RecordValue field={status} />} actions={actions}>
			{hasDetails && (
				<Panel>
					<ResourceDetails omit={inHeader} />
				</Panel>
			)}
			{pointing.map(({ other, field }) => (
				<Panel key={`${other.name}.${field.name}`} title={getResourceLabel(other.name, 2)} bodyPadding={0}>
					<ReferenceManyFieldBase reference={other.name} target={field.name}>
						<ResourceTable omit={[field.name]} bulkActionButtons={false} withTableBorder={false} />
					</ReferenceManyFieldBase>
				</Panel>
			))}
		</ShowView>
	);
}

function RecordValue({ field }: { field: FieldDefinition }) {
	return <FieldValue {...field} value={useFieldValue({ source: field.name })} />;
}

const empty = (value: unknown) =>
	value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);

function useRecordActions(definition: ResourceDefinition) {
	const deleteAction = useDeleteAction();
	const editAction = useEditAction();
	const actionFields = useActionFields(definition);
	const runAction = useRunAction(definition);

	return (record: RaRecord): PageAction[] => [
		deleteAction,
		...editAction(record),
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
}
