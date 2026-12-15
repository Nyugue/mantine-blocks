import { type Factory, factory, useProps } from "@mantine/core";
import { type FieldDefinition, fieldLabel } from "../../core/filters";
import { type FieldTypeInputProps, useFieldTypes } from "../../shared/fieldTypes";

export interface FieldInputProps
	extends Partial<Omit<FieldDefinition, "type" | "label" | "sortable" | "filterable" | "visibleWhen">>,
		Omit<FieldTypeInputProps, "field"> {
	/** Which input it is, from the field types: a built-in one such as `"text"`, `"money"`, `"enum"` or `"date"`, or one of `BlocksProvider`'s `fieldTypes` @default "text" */
	type?: FieldDefinition["type"];
}

export type FieldInputFactory = Factory<{
	props: FieldInputProps;
}>;

const defaultProps = {
	type: "text",
} satisfies Partial<FieldInputProps>;

export const FieldInput = factory<FieldInputFactory>((_props) => {
	"use memo";

	const {
		type,
		label,
		value,
		onChange,
		error,
		"aria-label": ariaLabel,
		"data-path": dataPath,
		...definition
	} = useProps("FieldInput", defaultProps, _props);

	const fieldType = useFieldTypes();
	const Input = fieldType(type)?.input;
	const field = { name: "", ...definition, type };

	if (!Input) {
		return null;
	}

	return (
		<Input
			field={field}
			label={label ?? (ariaLabel || !field.name ? undefined : fieldLabel(field))}
			aria-label={ariaLabel}
			value={value}
			onChange={onChange}
			error={error}
			required={field.required}
			data-path={dataPath}
		/>
	);
});

FieldInput.displayName = "mantine-blocks/FieldInput";
