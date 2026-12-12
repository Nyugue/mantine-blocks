import {
	builtInFieldTypes,
	currencyFractionDigits,
	type FieldDisplayProps,
	type FieldTypeDefinition,
	MoneyText,
	useFormatSettings,
} from "mantine-blocks";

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

/** ra-core's data providers send amounts in major units, dollars for USD, where the blocks take minor ones */
export const fieldTypes: Record<string, FieldTypeDefinition> = {
	money: { ...(builtInFieldTypes.money as FieldTypeDefinition), display: MoneyDisplay },
};
