import { FormSection, useFieldTypes } from "mantine-blocks";
import { useTranslate } from "ra-core";
import { definedField, type ResourceDefinition, type ResourceFormSection, useDefinition } from "./defineResource";
import { FormFieldInput } from "./ResourceInput";
import { SimpleForm, type SimpleFormProps } from "./SimpleForm";

export type ResourceFormProps = SimpleFormProps;

const details = "ra.message.details";

function sectionsOf(definition: ResourceDefinition, hasInput: (type: string) => boolean) {
	const field = (name: string) => definedField(definition, name, "ResourceForm");
	const form: (string | ResourceFormSection)[] = definition.form ?? [];
	const names = form.filter((item) => typeof item === "string");
	const sections = form.filter((item) => typeof item !== "string");

	if (definition.form === undefined) {
		return [{ title: details, fields: definition.fields.filter(({ type }) => hasInput(type)) }];
	}

	return [
		...(names.length > 0 ? [{ title: details, fields: names.map(field) }] : []),
		...sections.map((section) => ({ ...section, fields: section.fields.map(field) })),
	];
}

export function ResourceForm({ children, ...props }: ResourceFormProps) {
	const definition = useDefinition("ResourceForm");
	const fieldType = useFieldTypes();
	const translate = useTranslate();

	return (
		<SimpleForm {...props}>
			{children}
			{sectionsOf(definition, (type) => Boolean(fieldType(type)?.input)).map(({ title, description, fields }) => (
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
