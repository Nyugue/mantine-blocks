import {
	currencyFractionDigits,
	type DateRange,
	type FieldDefinition,
	type FieldTypeDefinition,
	type FilterCondition,
	type FilterState,
	resolveDateRange,
} from "mantine-blocks";
import { convertLegacyDataProvider, type DataProvider, type LegacyDataProvider, withLifecycleCallbacks } from "ra-core";

// biome-ignore lint/suspicious/noExplicitAny: the filters a data provider takes
export type FilterValues = Record<string, any>;

interface Mapping {
	fieldType: (type: string) => FieldTypeDefinition | undefined;
	currency: string;
}

const holdsList = (field: FieldDefinition) => ["multienum", "multirelation", "tags"].includes(field.type);

// mantine-blocks keeps amounts in minor units, and ra-core's data providers in major ones
const minorUnits = (field: FieldDefinition, currency: string) =>
	field.type === "money" ? 10 ** currencyFractionDigits(field.currency ?? currency) : 1;

const scaled = (condition: FilterCondition, scale: (value: number) => number) => {
	const each = (value: unknown) => (typeof value === "number" ? scale(value) : value);

	return {
		...condition,
		value: Array.isArray(condition.value) ? condition.value.map(each) : each(condition.value),
	} as FilterCondition;
};

function valuesOf(field: FieldDefinition, { operator, value }: FilterCondition): FilterValues {
	const key = (suffix = "") => `${field.name}${suffix}`;

	switch (operator) {
		case "contains":
			return { [key("_q")]: value };
		case "is":
			return { [key()]: value };
		case "isNot":
			return { [key("_neq")]: value };
		case "greaterThan":
			return { [key("_gt")]: value };
		case "lessThan":
			return { [key("_lt")]: value };

		case "between": {
			const [min, max] = value as [number | null, number | null];

			return { ...(min != null && { [key("_gte")]: min }), ...(max != null && { [key("_lte")]: max }) };
		}

		case "within":
			return { [key("_within")]: value };
		case "isAnyOf":
			return { [key(holdsList(field) ? "_inc_any" : "_eq_any")]: value };
		case "isNoneOf":
			return { [key(holdsList(field) ? "_ninc_any" : "_neq_any")]: value };
		case "isTrue":
			return { [key()]: true };
		case "isFalse":
			return { [key()]: false };
		default:
			return {};
	}
}

interface Read {
	condition: FilterCondition;
	keys: string[];
}

/** The field's condition in the list's filters, and the keys it comes from, when its type offers that operator */
function conditionOf(field: FieldDefinition, values: FilterValues, { fieldType }: Mapping): Read | undefined {
	const operators = fieldType(field.type)?.operators ?? [];
	const read = readCondition(field, values, operators);

	return read && operators.includes(read.condition.operator) ? read : undefined;
}

function readCondition(field: FieldDefinition, values: FilterValues, operators: FilterCondition["operator"][]) {
	const at = (suffix = "") => values[`${field.name}${suffix}`];
	const has = (suffix = "") => at(suffix) !== undefined;
	const read = (operator: FilterCondition["operator"], value: unknown, ...suffixes: string[]): Read => ({
		condition: { field: field.name, operator, value } as FilterCondition,
		keys: suffixes.map((suffix) => `${field.name}${suffix}`),
	});
	const ids = (value: unknown) =>
		(Array.isArray(value) ? value : [value]).map((id) =>
			field.type === "relation" || field.type === "multirelation" ? String(id) : id,
		);
	const anyOf = ["_eq_any", "_inc_any"].find((suffix) => has(suffix));
	const noneOf = ["_neq_any", "_ninc_any"].find((suffix) => has(suffix));

	if (has("_within")) {
		return read("within", at("_within"), "_within");
	}

	if (has("_q")) {
		return read("contains", at("_q"), "_q");
	}

	if (has("_neq")) {
		return operators.includes("isNoneOf") && !operators.includes("isNot")
			? read("isNoneOf", ids(at("_neq")), "_neq")
			: read("isNot", at("_neq"), "_neq");
	}

	if (has("_gt")) {
		return read("greaterThan", at("_gt"), "_gt");
	}

	if (has("_lt")) {
		return read("lessThan", at("_lt"), "_lt");
	}

	if (has("_gte") || has("_lte")) {
		return read("between", [at("_gte") ?? null, at("_lte") ?? null], "_gte", "_lte");
	}

	if (anyOf) {
		return read("isAnyOf", ids(at(anyOf)), anyOf);
	}

	if (noneOf) {
		return read("isNoneOf", ids(at(noneOf)), noneOf);
	}

	if (!has()) {
		return undefined;
	}

	if (operators.includes("isTrue")) {
		return read(at() === true || at() === "true" ? "isTrue" : "isFalse", undefined, "");
	}

	if (operators.includes("isAnyOf")) {
		return read("isAnyOf", ids(at()), "");
	}

	return read("is", at(), "");
}

/** The search and conditions of a list's filters, for the fields given */
export function toFilterState(values: FilterValues, fields: FieldDefinition[], mapping: Mapping): FilterState {
	const conditions = fields.flatMap((field) => {
		const condition = conditionOf(field, values, mapping)?.condition;
		const units = minorUnits(field, mapping.currency);

		return condition ? [units === 1 ? condition : scaled(condition, (value) => Math.round(value * units))] : [];
	});

	return {
		search: typeof values.q === "string" ? values.q : "",
		where: conditions.length > 1 ? { and: conditions } : conditions[0],
	};
}

function topNodes(where: FilterState["where"]) {
	if (!where) {
		return [];
	}

	return "and" in where ? where.and : [where];
}

export function toFilterValues(
	state: FilterState,
	previous: FilterValues,
	fields: FieldDefinition[],
	mapping: Mapping,
): FilterValues {
	const shown = new Set(fields.flatMap((field) => conditionOf(field, previous, mapping)?.keys ?? []));
	const others = Object.entries(previous).filter(([key]) => key !== "q" && !shown.has(key));
	const conditions = topNodes(state.where);

	return Object.assign(
		Object.fromEntries(others),
		state.search && { q: state.search },
		...conditions.map((condition) => {
			const field = "field" in condition && fields.find(({ name }) => name === condition.field);
			const units = field ? minorUnits(field, mapping.currency) : 1;

			return field ? valuesOf(field, units === 1 ? condition : scaled(condition, (value) => value / units)) : {};
		}),
	);
}

export const dayAfter = (day: string) => {
	const date = new Date(`${day}T00:00:00Z`);

	date.setUTCDate(date.getUTCDate() + 1);

	return date.toISOString().slice(0, 10);
};

function resolveFilterValues(values: FilterValues | undefined, timeZone: string | undefined) {
	if (!values || !Object.keys(values).some((key) => key.endsWith("_within"))) {
		return values;
	}

	return Object.fromEntries(
		Object.entries(values).flatMap(([key, value]) => {
			if (!key.endsWith("_within")) {
				return [[key, value]];
			}

			const field = key.slice(0, -"_within".length);
			const { from, to } = resolveDateRange(value as DateRange, { now: Date.now(), timeZone });

			return [...(from ? [[`${field}_gte`, from]] : []), ...(to ? [[`${field}_lt`, dayAfter(to)]] : [])];
		}),
	);
}

export function resolvingDateRanges(dataProvider: DataProvider | LegacyDataProvider, timeZone: string | undefined) {
	const resolve = async <Params extends { filter?: FilterValues }>(params: Params) => ({
		...params,
		filter: resolveFilterValues(params.filter, timeZone),
	});

	return withLifecycleCallbacks(
		dataProvider instanceof Function ? convertLegacyDataProvider(dataProvider) : dataProvider,
		[{ resource: "*", beforeGetList: resolve, beforeGetManyReference: resolve }],
	);
}
