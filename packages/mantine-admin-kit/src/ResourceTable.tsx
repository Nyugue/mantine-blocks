import { useResourceContext } from "ra-core";
import { useContext } from "react";
import { DataTable, type DataTableProps } from "./DataTable";
import { DefinitionsContext } from "./defineResource";
import { ReferenceField } from "./ReferenceField";

export type ResourceTableProps = Omit<DataTableProps, "children">;

/** The `DataTable` of the list around it, a column for each field of its resource's definition */
export function ResourceTable(props: ResourceTableProps) {
	const resource = useResourceContext();
	const definition = useContext(DefinitionsContext).find(({ name }) => name === resource);
	if (!definition) throw new Error(`ResourceTable: give "${resource}" to Admin's resources, from defineResource`);

	return (
		<DataTable {...props}>
			{definition.fields.map(({ name, label, type, options, currency, statusNamespace, sortable, resource }) =>
				type === "relation" && resource ? (
					<DataTable.Col
						key={name}
						source={name}
						label={label}
						disableSort={!sortable}
						render={(record) => <ReferenceField record={record} source={name} reference={resource} />}
					/>
				) : (
					<DataTable.Col
						key={name}
						source={name}
						label={label}
						disableSort={!sortable}
						type={type}
						options={options}
						currency={currency}
						statusNamespace={statusNamespace}
					/>
				),
			)}
		</DataTable>
	);
}
