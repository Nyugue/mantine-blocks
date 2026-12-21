import { type FieldDefinition, FormSection, useFieldTypes } from "mantine-blocks";
import { useRecordContext, useTranslate } from "ra-core";
import { sectionsOf, useDefinition } from "./defineResource";
import { FormFieldInput } from "./ResourceInput";
import { SimpleForm, type SimpleFormProps } from "./SimpleForm";

export type ResourceFormProps = SimpleFormProps;

const details = "ra.message.details";

export function ResourceForm({ children, ...props }: ResourceFormProps) {
	const definition = useDefinition("ResourceForm");
	const record = useRecordContext();
	const fieldType = useFieldTypes();
	const translate = useTranslate();

	const creating = record?.id === undefined;
	const shown = (field: FieldDefinition) => Boolean(fieldType(field.type)?.input) && !(creating && field.disabled);

	return (
		<SimpleForm {...props}>
			{children}
			{sectionsOf(definition, shown, "ResourceForm").map(({ title = details, description, fields }) => (
				<FormSection
					key={title}
					title={translate(title, { _: title })}
					description={description && translate(description, { _: description })}
				>
					{fields.map((field) => (
						<FormFieldInput key={field.name} field={field} />
					))}
				</FormSection>
			))}
		</SimpleForm>
	);
}
