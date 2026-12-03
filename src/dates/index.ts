import { DateFilter } from "../components/DateFilter/DateFilter.js";
import { fieldOperators } from "../core/filters.js";
import { DateDisplay, DateTimeDisplay, type FieldTypeDefinition } from "../shared/fieldTypes.js";
import { DateFieldInput } from "./DateFieldInput.js";
import { DateTimeFieldInput } from "./DateTimeFieldInput.js";

export * from "../components/DateFilter/index.js";
export * from "../components/DateRangeInput/index.js";
export * from "../components/DateRangePicker/index.js";

export const dateFieldType: FieldTypeDefinition = {
	operators: fieldOperators.date,
	filter: DateFilter,
	display: DateDisplay,
	input: DateFieldInput,
	sortDirection: "desc",
};

export const dateTimeFieldType: FieldTypeDefinition = {
	operators: fieldOperators.datetime,
	filter: DateFilter,
	display: DateTimeDisplay,
	input: DateTimeFieldInput,
	sortDirection: "desc",
};
