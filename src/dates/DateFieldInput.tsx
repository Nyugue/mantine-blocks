import { DateInput } from "@mantine/dates";
import type { FieldInputProps } from "../shared/fieldTypes.js";

export function DateFieldInput({ label, value, onChange }: FieldInputProps) {
	return (
		<DateInput
			label={label}
			value={typeof value === "string" || value instanceof Date ? value : null}
			onChange={onChange}
		/>
	);
}
