import { DateInput } from "@mantine/dates";
import { dateBound, inputProps } from "../shared/fieldInputProps.js";
import type { FieldTypeInputProps } from "../shared/fieldTypes.js";

export function DateFieldInput(props: FieldTypeInputProps) {
	return (
		<DateInput
			{...inputProps(props)}
			minDate={dateBound(props.field.min)}
			maxDate={dateBound(props.field.max)}
			value={dateBound(props.value) ?? null}
			onChange={props.onChange}
		/>
	);
}
