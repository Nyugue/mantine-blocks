import { type FilterPayload, ListBase, type RaRecord, useCanAccess, useListContext, useRedirect } from "ra-core";
import { useResourceBulkActions } from "./bulkActions";
import { DataTable, type DataTableProps, ListStorageKeyContext } from "./DataTable";
import { definedField, type ResourceDefinition, useDefinition, useDefinitionOf } from "./defineResource";
import { useRecordPage } from "./pageActions";
import { titleOf } from "./record";
import { useCreatePath } from "./routes";

export type ResourceTableProps = Omit<DataTableProps, "children"> & {
	/** Fields of the definition it leaves out, such as the one that points at the page's record */
	omit?: string[];
	/** Loads this resource's records itself, in its definition's `sort`, with a selection of its own and no checkboxes unless given `bulkActionButtons` @default the records of the list around it */
	resource?: string;
	/** Which records it loads with `resource`, as the data provider takes filters, such as `{ status: "ordered" }` */
	filter?: FilterPayload;
};

export function ResourceTable({ resource, filter, ...props }: ResourceTableProps) {
	const definition = useDefinitionOf(resource);
	const { canAccess } = useCanAccess({ action: "list", resource, enabled: resource !== undefined });

	if (resource === undefined) {
		return <DefinedTable {...props} />;
	}

	if (!canAccess) {
		return null;
	}

	return (
		<ListBase resource={resource} filter={filter} sort={definition?.sort} disableSyncWithLocation storeKey={false}>
			<ListStorageKeyContext value={undefined}>
				<DefinedTable bulkActionButtons={false} {...props} />
			</ListStorageKeyContext>
		</ListBase>
	);
}

function DefinedTable({ omit = [], bulkActionButtons, ...props }: Omit<ResourceTableProps, "resource" | "filter">) {
	const definition = useDefinition("ResourceTable");
	const createPath = useCreatePath();
	const redirect = useRedirect();
	const page = useRecordPage(definition.name);

	const shown = definition.columns?.map((name) => definedField(definition, name, "ResourceTable")) ?? definition.fields;
	const fields = shown.filter(({ name }) => !omit.includes(name));
	const title = titleOf(definition);
	const titled = fields.find(({ name }) => name === title) ?? fields[0];
	const recordPath =
		page && ((record: RaRecord) => createPath({ resource: definition.name, id: record.id, type: page }));
	const onRowClick: DataTableProps["onRowClick"] = page && (({ record }) => redirect(page, definition.name, record.id));
	const columns = fields.map((field) => (
		<DataTable.Col
			key={field.name}
			source={field.name}
			label={field.label}
			disableSort={!field.sortable}
			type={field.type}
			options={field.options}
			resource={field.resource}
			currency={field.currency}
			statusNamespace={field.statusNamespace}
			href={field === titled ? recordPath : undefined}
		/>
	));

	if (bulkActionButtons === false) {
		return (
			<DataTable bulkActionButtons={false} onRowClick={onRowClick} {...props}>
				{columns}
			</DataTable>
		);
	}

	return (
		<BulkTable definition={definition} bulkActionButtons={bulkActionButtons} onRowClick={onRowClick} {...props}>
			{columns}
		</BulkTable>
	);
}

function BulkTable({ definition, bulkActionButtons, ...props }: DataTableProps & { definition: ResourceDefinition }) {
	const bulkActions = useResourceBulkActions(definition);
	const { selectedIds } = useListContext();

	return (
		<DataTable
			bulkActions={bulkActions}
			bulkActionButtons={
				bulkActionButtons ?? (bulkActions.length === 0 && selectedIds.length === 0 ? false : undefined)
			}
			{...props}
		/>
	);
}
