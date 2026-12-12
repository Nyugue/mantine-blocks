import { RecordDetails, type RecordDetailsProps } from "mantine-blocks";
import { useRecordContext, useTranslateLabel } from "ra-core";
import { useDefinition } from "./defineResource";

export interface ResourceDetailsProps extends Omit<RecordDetailsProps, "record" | "fields"> {
	/** Fields of the definition it leaves out, such as those the page's header shows */
	omit?: string[];
}

export function ResourceDetails({ omit = [], ...props }: ResourceDetailsProps) {
	const definition = useDefinition("ResourceDetails");
	const record = useRecordContext();
	const translateLabel = useTranslateLabel();

	const fields = definition.fields
		.filter(({ name }) => !omit.includes(name))
		.map((field) => ({
			...field,
			label: String(translateLabel({ label: field.label, source: field.name, resource: definition.name })),
		}));

	return <RecordDetails record={record} fields={fields} {...props} />;
}
