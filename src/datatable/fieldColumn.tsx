import type { DataTableColumn } from "mantine-datatable";
import type { FieldDefinition } from "../core/filters";
import { readPath } from "../core/path";
import { type FieldTypeDefinition, TextDisplay } from "../shared/fieldTypes";

export function displayColumn<Row>(
	field: FieldDefinition,
	type: FieldTypeDefinition | undefined,
	currencyOf?: (record: Row) => string | undefined,
): Pick<DataTableColumn<Row>, "textAlign" | "render"> {
	const Display = type?.display ?? TextDisplay;

	return {
		textAlign: type?.textAlign,
		render: (record) => (
			<Display
				value={readPath(record, field.name)}
				field={currencyOf ? { ...field, currency: currencyOf(record) } : field}
			/>
		),
	};
}
