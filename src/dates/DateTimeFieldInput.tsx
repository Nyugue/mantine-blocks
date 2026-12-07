import { DateTimePicker } from "@mantine/dates";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone.js";
import utc from "dayjs/plugin/utc.js";
import type { FieldInputProps } from "../shared/fieldTypes.js";
import { useFormatSettings } from "../theme/BlocksProvider.js";

dayjs.extend(utc);
dayjs.extend(timezone);

export function DateTimeFieldInput({
	label,
	"aria-label": ariaLabel,
	value,
	onChange,
	error,
	required,
}: FieldInputProps) {
	const [{ timeZone }] = useFormatSettings();
	const date = typeof value === "string" || value instanceof Date ? dayjs(value) : null;

	return (
		<DateTimePicker
			label={label}
			aria-label={ariaLabel}
			error={error}
			withAsterisk={required}
			value={date?.isValid() ? date.tz(timeZone).format("YYYY-MM-DD HH:mm:ss") : null}
			onChange={(next) => onChange(next === null ? null : dayjs.tz(next, timeZone).toISOString())}
		/>
	);
}
