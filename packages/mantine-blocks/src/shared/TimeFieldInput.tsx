import { TimePicker } from "@mantine/dates";
import { inputProps } from "./fieldInputProps.js";
import type { FieldTypeInputProps } from "./fieldTypes.js";

export function TimeFieldInput(props: FieldTypeInputProps) {
	return (
		<TimePicker
			{...inputProps(props)}
			clearable
			min={typeof props.field.min === "string" ? props.field.min : undefined}
			max={typeof props.field.max === "string" ? props.field.max : undefined}
			value={typeof props.value === "string" ? props.value : ""}
			onChange={props.onChange}
		/>
	);
}
