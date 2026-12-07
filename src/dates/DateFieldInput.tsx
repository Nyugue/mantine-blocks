import { DateInput } from "@mantine/dates";
import type { FieldInputProps } from "../shared/fieldTypes.js";

export function DateFieldInput({ label, "aria-label": ariaLabel, value, onChange, error, required }: FieldInputProps) {
	return (
		<DateInput
			label={label}
			aria-label={ariaLabel}
			error={error}
			withAsterisk={required}
			value={typeof value === "string" || value instanceof Date ? value : null}
			onChange={onChange}
		/>
	);
}
