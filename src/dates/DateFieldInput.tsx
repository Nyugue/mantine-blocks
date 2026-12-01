import { DateInput } from "@mantine/dates";
import type { FieldInputProps } from "../shared/fieldTypes.js";

export function DateFieldInput({ label, "aria-label": ariaLabel, value, onChange }: FieldInputProps) {
	return (
		<DateInput
			label={label}
			aria-label={ariaLabel}
			value={typeof value === "string" || value instanceof Date ? value : null}
			onChange={onChange}
		/>
	);
}
