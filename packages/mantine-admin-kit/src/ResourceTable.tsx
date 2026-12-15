import { type RaRecord, useCreatePath, useRedirect } from "ra-core";
import { DataTable, type DataTableProps } from "./DataTable";
import { definedField, useDefinition } from "./defineResource";
import { ResourceBulkActions } from "./ResourceBulkActions";

export type ResourceTableProps = Omit<DataTableProps, "children"> & {
	/** Fields of the definition it leaves out, such as the one that points at the page's record */
	omit?: string[];
};

export function ResourceTable({
	omit = [],
	bulkActionButtons = <ResourceBulkActions />,
	...props
}: ResourceTableProps) {
	const definition = useDefinition("ResourceTable");
	const createPath = useCreatePath();
	const redirect = useRedirect();

	const shown = definition.columns?.map((name) => definedField(definition, name, "ResourceTable")) ?? definition.fields;
	const fields = shown.filter(({ name }) => !omit.includes(name));
	const titled = fields.find(({ name }) => name === definition.title) ?? fields[0];
	const recordPath = (record: RaRecord) => createPath({ resource: definition.name, id: record.id, type: "show" });

	return (
		<DataTable
			bulkActionButtons={bulkActionButtons}
			onRowClick={definition.show === false ? undefined : ({ record }) => redirect("show", definition.name, record.id)}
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
					href={field === titled && definition.show !== false ? recordPath : undefined}
				/>
			))}
		</DataTable>
	);
}
