import { type FieldDefinition, FieldValue, type PageAction, Panel } from "mantine-blocks";
import {
	type RaRecord,
	ReferenceManyFieldBase,
	useDataProvider,
	useFieldValue,
	useGetResourceLabel,
	useNotify,
	useRefresh,
	useUpdate,
} from "ra-core";
import { use } from "react";
import { DefinitionsContext, type ResourceDefinition, useDefinition } from "./defineResource";
import { ResourceDetails } from "./ResourceDetails";
import { ResourceTable } from "./ResourceTable";
import { Show } from "./Show";

export function ShowPage() {
	const definition = useDefinition("Admin");
	const definitions = use(DefinitionsContext);
	const getResourceLabel = useGetResourceLabel();
	const actions = useRecordActions(definition);

	const status = definition.fields.find(({ name }) => name === definition.status);
	const inHeader = [definition.title, definition.status].filter((name) => typeof name === "string");
	const pointing = definitions.flatMap((other) =>
		other.fields
			.filter(({ type, resource }) => type === "relation" && resource === definition.name)
			.map((field) => ({ other, field })),
	);

	return (
		<Show status={status && <RecordValue field={status} />} actions={actions}>
			<Panel>
				<ResourceDetails omit={inHeader} />
			</Panel>
			{pointing.map(({ other, field }) => (
				<Panel key={`${other.name}.${field.name}`} title={getResourceLabel(other.name, 2)} bodyPadding={0}>
					<ReferenceManyFieldBase reference={other.name} target={field.name}>
						<ResourceTable omit={[field.name]} />
					</ReferenceManyFieldBase>
				</Panel>
			))}
		</Show>
	);
}

function RecordValue({ field }: { field: FieldDefinition }) {
	return <FieldValue {...field} value={useFieldValue({ source: field.name })} />;
}

function useRecordActions(definition: ResourceDefinition) {
	const dataProvider = useDataProvider();
	const [update] = useUpdate();
	const notify = useNotify();
	const refresh = useRefresh();

	return (record: RaRecord) =>
		Object.entries(definition.actions ?? {}).map(([name, action]): PageAction => {
			const { label, icon: Icon, tone } = action;
			const shared = {
				id: `${definition.name}.${name}`,
				label,
				icon: Icon && <Icon size="1em" />,
				tone,
				disabledReason: action.disabledReason?.(record),
			};

			if (action.href) return { ...shared, href: action.href(record), target: action.target };

			const run = async () => {
				if (action.run) {
					await action.run(record, { dataProvider });
					refresh();
					if (action.successMessage) notify(action.successMessage, { type: "success" });
					return;
				}

				await update(
					definition.name,
					{
						id: record.id,
						data: typeof action.update === "function" ? action.update(record) : action.update,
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
				run,
			};
		});
}
