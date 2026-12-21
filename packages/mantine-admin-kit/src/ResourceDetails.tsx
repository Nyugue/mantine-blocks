import { RecordDetails, type RecordDetailsProps } from "mantine-blocks";
import { useRecordContext, useTranslateLabel } from "ra-core";
import { definedField, useDefinition } from "./defineResource";

export interface ResourceDetailsProps extends Omit<RecordDetailsProps, "record" | "fields"> {
	/** Fields of the definition it shows, in this order @default all of them */
	fields?: string[];
	/** Fields of the definition it leaves out, such as those the page's header shows */
	omit?: string[];
}

export function ResourceDetails({ fields: names, omit = [], ...props }: ResourceDetailsProps) {
	const definition = useDefinition("ResourceDetails");
	const record = useRecordContext();
	const translateLabel = useTranslateLabel();

	const fields = (names?.map((name) => definedField(definition, name, "ResourceDetails")) ?? definition.fields)
		.filter(({ name }) => !omit.includes(name))
		.map((field) => ({
			...field,
			label: String(translateLabel({ label: field.label, source: field.name, resource: definition.name })),
		}));

	return <RecordDetails record={record} fields={fields} {...props} />;
}
