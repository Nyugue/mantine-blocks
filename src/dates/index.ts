import { DateFilter } from "../components/DateFilter/DateFilter.js";
import { fieldOperators } from "../core/filters.js";
import { DateDisplay, type FieldTypeDefinition } from "../shared/fieldTypes.js";

export * from "../components/DateFilter/index.js";
export * from "../components/DateRangeInput/index.js";
export * from "../components/DateRangePicker/index.js";

export const dateFieldType: FieldTypeDefinition = {
	operators: fieldOperators.date,
	filter: DateFilter,
	display: DateDisplay,
	sortDirection: "desc",
};
