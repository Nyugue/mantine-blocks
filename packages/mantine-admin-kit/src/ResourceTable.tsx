import { type RaRecord, useCreatePath, useRedirect } from "ra-core";
import { DataTable, type DataTableProps } from "./DataTable";
import { definedField, useDefinition } from "./defineResource";
import { useRecordPage } from "./pageActions";
import { ResourceBulkActions } from "./ResourceBulkActions";
import { titleOf } from "./record";

export type ResourceTableProps = Omit<DataTableProps, "children"> & {
	/** Fields of the definition it leaves out, such as the one that points at the page's record */
	omit?: string[];
};

export function ResourceTable({ omit = [], bulkActionButtons, ...props }: ResourceTableProps) {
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

	return (
		<DataTable
			bulkActionButtons={bulkActionButtons === undefined ? <ResourceBulkActions /> : bulkActionButtons}
			onRowClick={page && (({ record }) => redirect(page, definition.name, record.id))}
			{...props}
		>
			{fields.map((field) => (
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
			))}
		</DataTable>
	);
}
