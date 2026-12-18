import { Panel } from "mantine-blocks";
import { ReferenceManyFieldBase, useCanAccessResources, useGetResourceLabel, useRecordContext } from "ra-core";
import { type ReactNode, use } from "react";
import { DefinitionsContext, useDefinition } from "./defineResource";
import { ResourceDetails } from "./ResourceDetails";
import { ResourceTable } from "./ResourceTable";
import { titleOf, valueAt } from "./record";
import { Show, type ShowProps } from "./Show";

export type ResourceDetailPageProps = ShowProps;

/** The record page `Admin` builds: the record's fields, your `children`, then the records of other resources that point to it */
export function ResourceDetailPage({ children, ...props }: ResourceDetailPageProps) {
	return (
		<Show {...props}>
			<RecordSections>{children}</RecordSections>
		</Show>
	);
}

function RecordSections({ children }: { children?: ReactNode }) {
	const definition = useDefinition("ResourceDetailPage");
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
	const { canAccess } = useCanAccessResources({
		action: "list",
		resources: [...new Set(pointing.map(({ other }) => other.name))],
	});
	const listed = pointing.filter(({ other }) => canAccess?.[other.name]);

	return (
		<>
			{hasDetails && <ResourceDetails omit={inHeader} />}
			{children}
			{listed.map(({ other, field }) => (
				<Panel key={`${other.name}.${field.name}`} title={getResourceLabel(other.name, 2)} bodyPadding={0}>
					<ReferenceManyFieldBase reference={other.name} target={field.name} sort={other.sort}>
						<ResourceTable omit={[field.name]} bulkActionButtons={false} />
					</ReferenceManyFieldBase>
				</Panel>
			))}
		</>
	);
}

const empty = (value: unknown) =>
	value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
