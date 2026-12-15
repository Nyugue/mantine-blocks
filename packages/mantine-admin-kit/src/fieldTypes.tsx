import { Group } from "@mantine/core";
import {
	builtInFieldTypes,
	currencyFractionDigits,
	type FieldDefinition,
	type FieldDisplayProps,
	type FieldTypeDefinition,
	type FieldTypeInputProps,
	MoneyText,
	type RelationFilterProps,
	useFormatSettings,
} from "mantine-blocks";
import type { Identifier } from "ra-core";
import { ReferenceById } from "./ReferenceField";
import { ReferenceFilter } from "./ReferenceFilter";
import { ReferenceMultiSelect, ReferenceSelect } from "./ReferenceSelect";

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
const OptionFilter = relation.filter as NonNullable<FieldTypeDefinition["filter"]>;

function RelationDisplay(props: FieldDisplayProps) {
	const { value, field } = props;

	if (field.resource === undefined || value === null || value === undefined || value === "") {
		return <OptionDisplay {...props} />;
	}

	return <ReferenceById reference={field.resource} id={value as Identifier} />;
}

function RelationInput(props: FieldTypeInputProps) {
	const { field, label, error, required, value, onChange } = props;

	if (field.resource === undefined) {
		return <OptionInput {...props} />;
	}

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

function RelationFilter({
	resource,
	options,
	...props
}: Omit<RelationFilterProps, "options"> & Pick<FieldDefinition, "options" | "resource">) {
	if (resource === undefined) {
		return <OptionFilter {...props} options={options} />;
	}

	return <ReferenceFilter {...props} reference={resource} />;
}

const multirelation = builtInFieldTypes.multirelation as FieldTypeDefinition;
const OptionsInput = multirelation.input as NonNullable<FieldTypeDefinition["input"]>;

function MultiRelationDisplay(props: FieldDisplayProps) {
	const { value, field } = props;

	if (field.resource === undefined || !Array.isArray(value) || value.length === 0) {
		return <OptionDisplay {...props} />;
	}

	return (
		<Group gap="xs" wrap="nowrap">
			{(value as Identifier[]).map((id) => (
				<ReferenceById key={id} reference={field.resource as string} id={id} />
			))}
		</Group>
	);
}

function MultiRelationInput(props: FieldTypeInputProps) {
	const { field, label, error, required, value, onChange } = props;

	if (field.resource === undefined) {
		return <OptionsInput {...props} />;
	}

	return (
		<ReferenceMultiSelect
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

export const withoutEmpty = (type: FieldTypeDefinition): FieldTypeDefinition => ({
	...type,
	operators: type.operators.filter((operator) => operator !== "isEmpty" && operator !== "isNotEmpty"),
});

export const fieldTypes: Record<string, FieldTypeDefinition> = {
	...Object.fromEntries(Object.entries(builtInFieldTypes).map(([name, type]) => [name, withoutEmpty(type)])),
	money: withoutEmpty({ ...money, display: MoneyDisplay, input: MoneyInput }),
	relation: withoutEmpty({ ...relation, display: RelationDisplay, input: RelationInput, filter: RelationFilter }),
	multirelation: withoutEmpty({
		...multirelation,
		display: MultiRelationDisplay,
		input: MultiRelationInput,
		filter: RelationFilter,
	}),
};
