import { DateInput } from "@mantine/dates";
import type { FieldInputProps } from "../shared/fieldTypes.js";

export function DateFieldInput({ label, "aria-label": ariaLabel, value, onChange, error }: FieldInputProps) {
	return (
		<DateInput
			label={label}
			aria-label={ariaLabel}
			error={error}
			value={typeof value === "string" || value instanceof Date ? value : null}
			onChange={onChange}
		/>
	);
}
