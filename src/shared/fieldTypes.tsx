import { useProps } from "@mantine/core";
import { type ComponentType, useCallback } from "react";
import { BooleanFilter } from "../components/BooleanFilter/BooleanFilter";
import { DateText } from "../components/DateText/DateText";
import { EnumFilter } from "../components/EnumFilter/EnumFilter";
import { MoneyFilter } from "../components/MoneyFilter/MoneyFilter";
import { MoneyText } from "../components/MoneyText/MoneyText";
import { NumberFilter } from "../components/NumberFilter/NumberFilter";
import { NumberText } from "../components/NumberText/NumberText";
import { RelationFilter, type RelationFilterProps } from "../components/RelationFilter/RelationFilter";
import { TextFilter } from "../components/TextFilter/TextFilter";
import { TruncatedText } from "../components/TruncatedText/TruncatedText";
import { type FieldDefinition, type FilterOperator, fieldOperators } from "../core/filters";
import { type DateLike, emptyValue } from "../core/format";
import { useBlocksSettings } from "../theme/BlocksProvider";
import { booleanLabelDefaults } from "./filterShell";

export interface FieldDisplayProps {
	value: unknown;
	field: FieldDefinition;
}

export interface FieldTypeDefinition {
	operators: FilterOperator[];
	/** Takes `field`, `label` and `variant`, plus the field's `options` and `currency` */
	// biome-ignore lint/suspicious/noExplicitAny: each type's filter has its own props
	filter: ComponentType<any>;
	/** Shows a value, such as in a table cell @default the value as text */
	display?: ComponentType<FieldDisplayProps>;
	/** The direction of a first click on its column @default "asc" */
	sortDirection?: "asc" | "desc";
	textAlign?: "left" | "center" | "right";
}

const blank = (value: unknown) => value === null || value === undefined || value === "";

export function TextDisplay({ value }: FieldDisplayProps) {
	return blank(value) ? emptyValue : <TruncatedText value={String(value)} size="sm" />;
}

function NumberDisplay({ value }: FieldDisplayProps) {
	return <NumberText value={typeof value === "number" ? value : null} size="sm" />;
}

function MoneyDisplay({ value, field }: FieldDisplayProps) {
	return <MoneyText amount={typeof value === "number" ? value : null} currency={field.currency} size="sm" />;
}

function OptionDisplay({ value, field }: FieldDisplayProps) {
	const values = (Array.isArray(value) ? value : [value]).filter((item) => !blank(item));

	if (values.length === 0) return emptyValue;

	return values
		.map((item) => field.options?.find((option) => option.value === String(item))?.label ?? String(item))
		.join(", ");
}

function BooleanDisplay({ value }: FieldDisplayProps) {
	const noProps: Partial<typeof booleanLabelDefaults> = {};
	const { yesLabel, noLabel } = useProps("BooleanFilter", booleanLabelDefaults, noProps);

	return value === true ? yesLabel : value === false ? noLabel : emptyValue;
}

export function DateDisplay({ value }: FieldDisplayProps) {
	return <DateText value={blank(value) ? null : (value as DateLike)} size="sm" />;
}

function RelationFieldFilter({
	options,
	...props
}: Omit<RelationFilterProps, "options"> & Pick<FieldDefinition, "options">) {
	return <RelationFilter {...props} options={options?.map(({ value, label }) => ({ id: value, name: label }))} />;
}

const builtInFieldTypes: Record<string, FieldTypeDefinition> = {
	text: { operators: fieldOperators.text, filter: TextFilter, display: TextDisplay },
	number: {
		operators: fieldOperators.number,
		filter: NumberFilter,
		display: NumberDisplay,
		sortDirection: "desc",
		textAlign: "right",
	},
	money: {
		operators: fieldOperators.money,
		filter: MoneyFilter,
		display: MoneyDisplay,
		sortDirection: "desc",
		textAlign: "right",
	},
	enum: { operators: fieldOperators.enum, filter: EnumFilter, display: OptionDisplay },
	relation: { operators: fieldOperators.relation, filter: RelationFieldFilter, display: OptionDisplay },
	boolean: { operators: fieldOperators.boolean, filter: BooleanFilter, display: BooleanDisplay },
};

export function useFieldTypes() {
	const { fieldTypes } = useBlocksSettings();

	return useCallback(
		(type: string): FieldTypeDefinition | undefined => fieldTypes[type] ?? builtInFieldTypes[type],
		[fieldTypes],
	);
}

export function FieldFilter({ field, variant }: { field: FieldDefinition; variant: "field" | "chip" }) {
	const Filter = useFieldTypes()(field.type)?.filter;

	if (!Filter) return null;

	return (
		<Filter
			field={field.name}
			label={field.label}
			variant={variant}
			options={field.options}
			currency={field.currency}
		/>
	);
}
