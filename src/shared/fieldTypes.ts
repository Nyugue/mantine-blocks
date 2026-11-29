import type { ComponentType } from "react";
import { BooleanFilter } from "../components/BooleanFilter/BooleanFilter";
import { EnumFilter } from "../components/EnumFilter/EnumFilter";
import { MoneyFilter } from "../components/MoneyFilter/MoneyFilter";
import { NumberFilter } from "../components/NumberFilter/NumberFilter";
import { RelationFilter } from "../components/RelationFilter/RelationFilter";
import { TextFilter } from "../components/TextFilter/TextFilter";
import { type FilterOperator, fieldOperators } from "../core/filters";
import { useBlocksSettings } from "../theme/BlocksProvider";

export interface FieldTypeDefinition {
	operators: FilterOperator[];
	/** Takes `field`, `label` and `variant`, plus the field's `options` and `currency` */
	// biome-ignore lint/suspicious/noExplicitAny: each type's filter has its own props
	filter: ComponentType<any>;
}

const builtInFieldTypes: Record<string, FieldTypeDefinition> = {
	text: { operators: fieldOperators.text, filter: TextFilter },
	number: { operators: fieldOperators.number, filter: NumberFilter },
	money: { operators: fieldOperators.money, filter: MoneyFilter },
	enum: { operators: fieldOperators.enum, filter: EnumFilter },
	relation: { operators: fieldOperators.relation, filter: RelationFilter },
	boolean: { operators: fieldOperators.boolean, filter: BooleanFilter },
};

/** The type's definition, from the provider's `fieldTypes` or the built-in ones */
export function useFieldType(type: string): FieldTypeDefinition | undefined {
	const { fieldTypes } = useBlocksSettings();

	return fieldTypes[type] ?? builtInFieldTypes[type];
}
