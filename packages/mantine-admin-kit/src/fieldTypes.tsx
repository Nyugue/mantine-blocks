import {
	builtInFieldTypes,
	currencyFractionDigits,
	type FieldDisplayProps,
	type FieldTypeDefinition,
	MoneyText,
	useFormatSettings,
} from "mantine-blocks";
import type { Identifier } from "ra-core";
import { ReferenceById } from "./ReferenceField";

function MoneyDisplay({ value, field }: FieldDisplayProps) {
	const [{ currency, locale }] = useFormatSettings();
	const minorUnits = 10 ** currencyFractionDigits(field.currency ?? currency, locale);

	return (
		<MoneyText
			value={typeof value === "number" ? Math.round(value * minorUnits) : null}
			currency={field.currency}
			size="sm"
		/>
	);
}

const relation = builtInFieldTypes.relation as FieldTypeDefinition;
const OptionDisplay = relation.display as NonNullable<FieldTypeDefinition["display"]>;

function RelationDisplay(props: FieldDisplayProps) {
	const { value, field } = props;

	if (field.resource === undefined || value === null || value === undefined || value === "")
		return <OptionDisplay {...props} />;

	return <ReferenceById reference={field.resource} id={value as Identifier} />;
}

export const fieldTypes: Record<string, FieldTypeDefinition> = {
	money: { ...(builtInFieldTypes.money as FieldTypeDefinition), display: MoneyDisplay },
	relation: { ...relation, display: RelationDisplay },
};
