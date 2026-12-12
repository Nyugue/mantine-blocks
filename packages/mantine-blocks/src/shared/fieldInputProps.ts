import type { FieldTypeInputProps } from "./fieldTypes";

export const dateBound = (value: unknown) => (typeof value === "string" || value instanceof Date ? value : undefined);

export const inputProps = ({
	field,
	label,
	"aria-label": ariaLabel,
	error,
	required,
	"data-path": path,
}: FieldTypeInputProps) => ({
	label,
	"aria-label": ariaLabel,
	description: field.description,
	placeholder: field.placeholder,
	disabled: field.disabled,
	error,
	withAsterisk: required,
	"data-path": path,
});
