import { Group, NumberInput, Select, TextInput, useProps } from "@mantine/core";
import { type ComponentType, type ReactNode, useCallback } from "react";
import { BooleanFilter } from "../components/BooleanFilter/BooleanFilter";
import { DateText } from "../components/DateText/DateText";
import { EntitySelect } from "../components/EntitySelect/EntitySelect";
import { EnumFilter } from "../components/EnumFilter/EnumFilter";
import { MoneyFilter } from "../components/MoneyFilter/MoneyFilter";
import { MoneyInput } from "../components/MoneyInput/MoneyInput";
import { MoneyText } from "../components/MoneyText/MoneyText";
import { NumberFilter } from "../components/NumberFilter/NumberFilter";
import { NumberText } from "../components/NumberText/NumberText";
import { RelationFilter, type RelationFilterProps } from "../components/RelationFilter/RelationFilter";
import { StatusBadge } from "../components/StatusBadge/StatusBadge";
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

export interface FieldInputProps {
	field: FieldDefinition;
	label?: ReactNode;
	/** Names the input where its label isn't shown, such as in `InlineEdit` */
	"aria-label"?: string;
	value: unknown;
	onChange: (value: unknown) => void;
	/** Shown under the input, as in Mantine's inputs */
	error?: ReactNode;
}

export interface FieldTypeDefinition {
	operators: FilterOperator[];
	/** Takes `field`, `label` and `variant`, plus the field's `options`, `currency` and `resource`. Without it, fields of this type can't be filtered. */
	// biome-ignore lint/suspicious/noExplicitAny: each type's filter has its own props
	filter?: ComponentType<any>;
	/** Shows a value, such as in a table cell @default the value as text */
	display?: ComponentType<FieldDisplayProps>;
	/** Edits a value, such as in `BulkEditor` */
	input?: ComponentType<FieldInputProps>;
	/** Saves as soon as the input changes in `InlineEdit`, as for a pick from a list, rather than on Enter or when focus leaves */
	saveOnChange?: boolean;
	/** The direction of a first click on its column @default "asc" */
	sortDirection?: "asc" | "desc";
	textAlign?: "left" | "center" | "right";
}

export const blank = (value: unknown) => value === null || value === undefined || value === "";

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
	const values = (Array.isArray(value) ? value : [value]).filter((item) => !blank(item)).map(String);
	const labelOf = (item: string) => field.options?.find((option) => option.value === item)?.label ?? item;
	const { statusNamespace } = field;

	if (values.length === 0) return emptyValue;
	if (statusNamespace === undefined) return values.map(labelOf).join(", ");

	return (
		<Group gap={4} wrap="nowrap" miw="max-content">
			{values.map((item) => (
				<StatusBadge key={item} namespace={statusNamespace} value={item}>
					{labelOf(item)}
				</StatusBadge>
			))}
		</Group>
	);
}

const noLabels: Partial<typeof booleanLabelDefaults> = {};

const useBooleanLabels = () => useProps("BooleanFilter", booleanLabelDefaults, noLabels);

const entities = (options: FieldDefinition["options"]) =>
	options?.map(({ value, label }) => ({ id: value, name: label }));

function BooleanDisplay({ value }: FieldDisplayProps) {
	const { yesLabel, noLabel } = useBooleanLabels();

	return value === true ? yesLabel : value === false ? noLabel : emptyValue;
}

export function DateDisplay({ value }: FieldDisplayProps) {
	return <DateText value={blank(value) ? null : (value as DateLike)} size="sm" />;
}

export function DateTimeDisplay({ value }: FieldDisplayProps) {
	return <DateText value={blank(value) ? null : (value as DateLike)} format="datetime" size="sm" />;
}

function TextFieldInput({ label, "aria-label": ariaLabel, value, onChange, error }: FieldInputProps) {
	return (
		<TextInput
			label={label}
			aria-label={ariaLabel}
			error={error}
			value={typeof value === "string" ? value : ""}
			onChange={(event) => onChange(event.currentTarget.value)}
		/>
	);
}

function NumberFieldInput({ label, "aria-label": ariaLabel, value, onChange, error }: FieldInputProps) {
	return (
		<NumberInput
			label={label}
			aria-label={ariaLabel}
			error={error}
			value={typeof value === "number" ? value : ""}
			onChange={(next) => onChange(typeof next === "number" ? next : null)}
		/>
	);
}

function MoneyFieldInput({ field, label, "aria-label": ariaLabel, value, onChange, error }: FieldInputProps) {
	return (
		<MoneyInput
			label={label}
			aria-label={ariaLabel}
			error={error}
			currency={field.currency}
			value={typeof value === "number" ? value : null}
			onChange={onChange}
		/>
	);
}

function OptionFieldInput({ field, label, "aria-label": ariaLabel, value, onChange, error }: FieldInputProps) {
	return (
		<Select
			label={label}
			aria-label={ariaLabel}
			error={error}
			data={field.options ?? []}
			value={blank(value) ? null : String(value)}
			onChange={onChange}
		/>
	);
}

function RelationFieldInput({ field, label, "aria-label": ariaLabel, value, onChange, error }: FieldInputProps) {
	const options = entities(field.options) ?? [];

	return (
		<EntitySelect
			label={label}
			aria-label={ariaLabel}
			error={error}
			recents={options}
			search={async (query) => options.filter((option) => option.name.toLowerCase().includes(query.toLowerCase()))}
			value={options.find((option) => option.id === value) ?? null}
			onChange={(option) => onChange(option?.id ?? null)}
		/>
	);
}

function BooleanFieldInput({ label, "aria-label": ariaLabel, value, onChange, error }: FieldInputProps) {
	const { yesLabel, noLabel } = useBooleanLabels();

	return (
		<Select
			label={label}
			aria-label={ariaLabel}
			error={error}
			data={[
				{ value: "true", label: yesLabel },
				{ value: "false", label: noLabel },
			]}
			value={typeof value === "boolean" ? String(value) : null}
			onChange={(next) => onChange(next === null ? null : next === "true")}
		/>
	);
}

function RelationFieldFilter({
	options,
	...props
}: Omit<RelationFilterProps, "options"> & Pick<FieldDefinition, "options">) {
	return <RelationFilter {...props} options={entities(options)} />;
}

/** The types blocks know, which `BlocksProvider`'s `fieldTypes` can replace, such as with fewer `operators` */
export const builtInFieldTypes: Record<string, FieldTypeDefinition> = {
	text: { operators: fieldOperators.text, filter: TextFilter, display: TextDisplay, input: TextFieldInput },
	number: {
		operators: fieldOperators.number,
		filter: NumberFilter,
		display: NumberDisplay,
		input: NumberFieldInput,
		sortDirection: "desc",
		textAlign: "right",
	},
	money: {
		operators: fieldOperators.money,
		filter: MoneyFilter,
		display: MoneyDisplay,
		input: MoneyFieldInput,
		sortDirection: "desc",
		textAlign: "right",
	},
	enum: {
		operators: fieldOperators.enum,
		filter: EnumFilter,
		display: OptionDisplay,
		input: OptionFieldInput,
		saveOnChange: true,
	},
	relation: {
		operators: fieldOperators.relation,
		filter: RelationFieldFilter,
		display: OptionDisplay,
		input: RelationFieldInput,
		saveOnChange: true,
	},
	boolean: {
		operators: fieldOperators.boolean,
		filter: BooleanFilter,
		display: BooleanDisplay,
		input: BooleanFieldInput,
		saveOnChange: true,
	},
	date: { operators: fieldOperators.date, display: DateDisplay, sortDirection: "desc" },
	datetime: { operators: fieldOperators.datetime, display: DateTimeDisplay, sortDirection: "desc" },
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
			resource={field.resource}
		/>
	);
}
