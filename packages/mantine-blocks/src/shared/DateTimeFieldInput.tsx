import { DateTimePicker } from "@mantine/dates";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone.js";
import utc from "dayjs/plugin/utc.js";
import { useFormatSettings } from "../theme/BlocksProvider.js";
import { dateBound, inputProps } from "./fieldInputProps.js";
import type { FieldTypeInputProps } from "./fieldTypes.js";

dayjs.extend(utc);
dayjs.extend(timezone);

export function DateTimeFieldInput(props: FieldTypeInputProps) {
	const [{ timeZone }] = useFormatSettings();
	const value = dateBound(props.value);
	const date = value === undefined ? null : dayjs(value);

	return (
		<DateTimePicker
			{...inputProps(props)}
			minDate={dateBound(props.field.min)}
			maxDate={dateBound(props.field.max)}
			value={date?.isValid() ? date.tz(timeZone).format("YYYY-MM-DD HH:mm:ss") : null}
			onChange={(next) => props.onChange(next === null ? null : dayjs.tz(next, timeZone).toISOString())}
		/>
	);
}
