import { type FieldDefinition, FieldValue, type PageAction, Panel } from "mantine-blocks";
import {
	type RaRecord,
	ReferenceManyFieldBase,
	ShowBase,
	useDataProvider,
	useFieldValue,
	useGetResourceLabel,
	useNotify,
	useRecordContext,
	useRefresh,
	useTranslateLabel,
	useUpdate,
} from "ra-core";
import { use } from "react";
import { DefinitionsContext, definedField, type ResourceDefinition, useDefinition } from "./defineResource";
import { useDeleteAction, useEditAction } from "./pageActions";
import { ResourceDetails } from "./ResourceDetails";
import { ResourceTable } from "./ResourceTable";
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
						<ResourceTable omit={[field.name]} />
					</ReferenceManyFieldBase>
				</Panel>
			))}
		</ShowView>
	);
}

function RecordValue({ field }: { field: FieldDefinition }) {
	return <FieldValue {...field} value={useFieldValue({ source: field.name })} />;
}

const valueAt = (record: RaRecord | undefined, path: string) =>
	path.split(".").reduce<unknown>((value, key) => (value as Record<string, unknown> | undefined)?.[key], record);

const empty = (value: unknown) =>
	value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);

function useRecordActions(definition: ResourceDefinition) {
	const dataProvider = useDataProvider();
	const [update] = useUpdate();
	const notify = useNotify();
	const refresh = useRefresh();
	const translateLabel = useTranslateLabel();
	const deleteAction = useDeleteAction();
	const editAction = useEditAction();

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

			if (action.href) return { ...shared, href: action.href(record), target: action.target };

			const fields = action.fields?.map((field) => {
				const asked = typeof field === "string" ? definedField(definition, field, "Admin") : field;

				return {
					...asked,
					label: String(translateLabel({ label: asked.label, source: asked.name, resource: definition.name })),
				};
			});

			const run = async (values: Record<string, unknown>) => {
				if (action.run) {
					await action.run(record, { dataProvider, values });
					refresh();
					if (action.successMessage) notify(action.successMessage, { type: "success" });
					return;
				}

				await update(
					definition.name,
					{
						id: record.id,
						data: typeof action.update === "function" ? action.update(record, values) : action.update,
						previousData: record,
					},
					{ mutationMode: "pessimistic", returnPromise: true },
				);
				notify(action.successMessage ?? "ra.notification.updated", {
					type: "success",
					messageArgs: { smart_count: 1 },
				});
			};

			return {
				...shared,
				confirm: typeof action.confirm === "function" ? action.confirm(record) : action.confirm,
				fields,
				defaultValues: fields && {
					...Object.fromEntries(
						action.fields?.filter((field) => typeof field === "string").map((name) => [name, valueAt(record, name)]) ??
							[],
					),
					...(typeof action.defaultValues === "function" ? action.defaultValues(record) : action.defaultValues),
				},
				run,
			};
		}),
	];
}
