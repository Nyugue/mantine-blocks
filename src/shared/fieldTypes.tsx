import { type ComponentType, useCallback } from "react";
import { BooleanFilter } from "../components/BooleanFilter/BooleanFilter";
import { EnumFilter } from "../components/EnumFilter/EnumFilter";
import { MoneyFilter } from "../components/MoneyFilter/MoneyFilter";
import { NumberFilter } from "../components/NumberFilter/NumberFilter";
import { RelationFilter, type RelationFilterProps } from "../components/RelationFilter/RelationFilter";
import { TextFilter } from "../components/TextFilter/TextFilter";
import { type FieldDefinition, type FilterOperator, fieldOperators } from "../core/filters";
import { useBlocksSettings } from "../theme/BlocksProvider";

export interface FieldTypeDefinition {
	operators: FilterOperator[];
	/** Takes `field`, `label` and `variant`, plus the field's `options` and `currency` */
	// biome-ignore lint/suspicious/noExplicitAny: each type's filter has its own props
	filter: ComponentType<any>;
}

function RelationFieldFilter({
	options,
	...props
}: Omit<RelationFilterProps, "options"> & Pick<FieldDefinition, "options">) {
	return <RelationFilter {...props} options={options?.map(({ value, label }) => ({ id: value, name: label }))} />;
}

const builtInFieldTypes: Record<string, FieldTypeDefinition> = {
	text: { operators: fieldOperators.text, filter: TextFilter },
	number: { operators: fieldOperators.number, filter: NumberFilter },
	money: { operators: fieldOperators.money, filter: MoneyFilter },
	enum: { operators: fieldOperators.enum, filter: EnumFilter },
	relation: { operators: fieldOperators.relation, filter: RelationFieldFilter },
	boolean: { operators: fieldOperators.boolean, filter: BooleanFilter },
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
