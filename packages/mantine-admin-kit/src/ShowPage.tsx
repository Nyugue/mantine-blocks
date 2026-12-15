import { Panel } from "mantine-blocks";
import { ReferenceManyFieldBase, ShowBase, useGetResourceLabel, useRecordContext } from "ra-core";
import { use } from "react";
import { DefinitionsContext, useDefinition } from "./defineResource";
import { ResourceDetails } from "./ResourceDetails";
import { ResourceTable } from "./ResourceTable";
import { titleOf, valueAt } from "./record";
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

	const inHeader = [titleOf(definition), definition.status].filter((name) => typeof name === "string");
	const hasDetails = definition.fields.some(({ name }) => !inHeader.includes(name) && !empty(valueAt(record, name)));
	const pointing = definitions.flatMap((other) =>
		other.fields
			.filter(({ type, resource }) => type === "relation" && resource === definition.name)
			.map((field) => ({ other, field })),
	);

	return (
		<ShowView>
			{hasDetails && (
				<Panel>
					<ResourceDetails omit={inHeader} />
				</Panel>
			)}
			{pointing.map(({ other, field }) => (
				<Panel key={`${other.name}.${field.name}`} title={getResourceLabel(other.name, 2)} bodyPadding={0}>
					<ReferenceManyFieldBase reference={other.name} target={field.name}>
						<ResourceTable omit={[field.name]} bulkActionButtons={false} />
					</ReferenceManyFieldBase>
				</Panel>
			))}
		</ShowView>
	);
}

const empty = (value: unknown) =>
	value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
