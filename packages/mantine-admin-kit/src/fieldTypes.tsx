import {
	builtInFieldTypes,
	currencyFractionDigits,
	type FieldDefinition,
	type FieldDisplayProps,
	type FieldTypeDefinition,
	type FieldTypeInputProps,
	MoneyText,
	useFormatSettings,
} from "mantine-blocks";
import type { Identifier } from "ra-core";
import { ReferenceById } from "./ReferenceField";
import { ReferenceSelect } from "./ReferenceSelect";

const money = builtInFieldTypes.money as FieldTypeDefinition;
const MinorUnitsInput = money.input as NonNullable<FieldTypeDefinition["input"]>;

function useMinorUnits(field: FieldDefinition) {
	const [{ currency, locale }] = useFormatSettings();

	return 10 ** currencyFractionDigits(field.currency ?? currency, locale);
}

function MoneyDisplay({ value, field }: FieldDisplayProps) {
	const minorUnits = useMinorUnits(field);

	return (
		<MoneyText
			value={typeof value === "number" ? Math.round(value * minorUnits) : null}
			currency={field.currency}
			size="sm"
		/>
	);
}

function MoneyInput(props: FieldTypeInputProps) {
	const minorUnits = useMinorUnits(props.field);
	const { value, onChange } = props;

	return (
		<MinorUnitsInput
			{...props}
			value={typeof value === "number" ? Math.round(value * minorUnits) : null}
			onChange={(next) => onChange(typeof next === "number" ? next / minorUnits : null)}
		/>
	);
}

const relation = builtInFieldTypes.relation as FieldTypeDefinition;
const OptionDisplay = relation.display as NonNullable<FieldTypeDefinition["display"]>;
const OptionInput = relation.input as NonNullable<FieldTypeDefinition["input"]>;

function RelationDisplay(props: FieldDisplayProps) {
	const { value, field } = props;

	if (field.resource === undefined || value === null || value === undefined || value === "")
		return <OptionDisplay {...props} />;

	return <ReferenceById reference={field.resource} id={value as Identifier} />;
}

function RelationInput(props: FieldTypeInputProps) {
	const { field, label, error, required, value, onChange } = props;

	if (field.resource === undefined) return <OptionInput {...props} />;

	return (
		<ReferenceSelect
			reference={field.resource}
			label={label}
			aria-label={props["aria-label"]}
			description={field.description}
			placeholder={field.placeholder}
			disabled={field.disabled}
			error={error}
			withAsterisk={required}
			data-path={props["data-path"]}
			value={value}
			onChange={onChange}
		/>
	);
}

export const fieldTypes: Record<string, FieldTypeDefinition> = {
	money: { ...money, display: MoneyDisplay, input: MoneyInput },
	relation: { ...relation, display: RelationDisplay, input: RelationInput },
};
