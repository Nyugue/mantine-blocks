import {
	Anchor,
	Badge,
	Checkbox,
	Code,
	ColorInput,
	ColorSwatch,
	FileInput,
	Group,
	JsonInput,
	MultiSelect,
	NumberInput,
	OverflowList,
	PhoneInput,
	Select,
	TagsInput,
	Textarea,
	TextInput,
	Tooltip,
	useProps,
	VisuallyHidden,
} from "@mantine/core";
import { type ComponentType, lazy, type ReactElement, type ReactNode, Suspense, useCallback, useState } from "react";
import { AddressFilter } from "../components/AddressFilter/AddressFilter";
import { AddressInput, type AddressValue } from "../components/AddressInput/AddressInput";
import { BooleanFilter } from "../components/BooleanFilter/BooleanFilter";
import { CopyableText } from "../components/CopyableText/CopyableText";
import { CountryFilter } from "../components/CountryFilter/CountryFilter";
import { CountrySelect } from "../components/CountrySelect/CountrySelect";
import { CurrencyFilter } from "../components/CurrencyFilter/CurrencyFilter";
import { CurrencySelect } from "../components/CurrencySelect/CurrencySelect";
import { DateText } from "../components/DateText/DateText";
import { DurationFilter } from "../components/DurationFilter/DurationFilter";
import { DurationInput } from "../components/DurationInput/DurationInput";
import { EntityMultiSelect } from "../components/EntityMultiSelect/EntityMultiSelect";
import { EntitySelect } from "../components/EntitySelect/EntitySelect";
import { EnumFilter } from "../components/EnumFilter/EnumFilter";
import { IbanFilter } from "../components/IbanFilter/IbanFilter";
import { IbanInput } from "../components/IbanInput/IbanInput";
import { LanguageFilter } from "../components/LanguageFilter/LanguageFilter";
import { LanguageSelect } from "../components/LanguageSelect/LanguageSelect";
import { MoneyFilter } from "../components/MoneyFilter/MoneyFilter";
import { MoneyInput } from "../components/MoneyInput/MoneyInput";
import { MoneyText } from "../components/MoneyText/MoneyText";
import { NumberFilter } from "../components/NumberFilter/NumberFilter";
import { NumberText } from "../components/NumberText/NumberText";
import { RelationFilter, type RelationFilterProps } from "../components/RelationFilter/RelationFilter";
import { SirenFilter } from "../components/SirenFilter/SirenFilter";
import { SirenInput } from "../components/SirenInput/SirenInput";
import { SiretFilter } from "../components/SiretFilter/SiretFilter";
import { SiretInput } from "../components/SiretInput/SiretInput";
import { StatusBadge } from "../components/StatusBadge/StatusBadge";
import { TextFilter } from "../components/TextFilter/TextFilter";
import { TimezoneFilter } from "../components/TimezoneFilter/TimezoneFilter";
import { TimezoneSelect } from "../components/TimezoneSelect/TimezoneSelect";
import { TruncatedText } from "../components/TruncatedText/TruncatedText";
import { VatNumberFilter } from "../components/VatNumberFilter/VatNumberFilter";
import { VatNumberInput } from "../components/VatNumberInput/VatNumberInput";
import { type FieldDefinition, type FilterOperator, fieldLabel, fieldOperators, humanize } from "../core/filters";
import { type DateLike, emptyValue, formatDuration, formatTime } from "../core/format";
import {
	formatIban,
	formatSiren,
	formatSiret,
	formatVatNumber,
	isValidIban,
	isValidSiren,
	isValidSiret,
	isValidVatNumber,
} from "../core/identifiers";
import { readPath } from "../core/path";
import { useBlocksSettings, useFormatSettings, useHydrated } from "../theme/BlocksProvider";
import { isEmail } from "./email";
import { inputProps } from "./fieldInputProps";
import { booleanLabelDefaults } from "./filterShell";
import { intlName } from "./intlSelect";
import { optionValue, textOptions } from "./options";

export interface FieldDisplayProps {
	value: unknown;
	field: FieldDefinition;
}

export interface FieldTypeInputProps {
	field: FieldDefinition;
	label?: ReactNode;
	/** Names the input where its label isn't shown, such as in `InlineEdit` */
	"aria-label"?: string;
	value: unknown;
	onChange: (value: unknown) => void;
	/** Shown under the input, as in Mantine's inputs */
	error?: ReactNode;
	/** Marks the label of a field a form requires */
	required?: boolean;
	/** Lets `form.focusInput` find the input */
	"data-path"?: string;
}

export interface FieldTypeDefinition {
	operators: FilterOperator[];
	/** Takes `field`, `label`, `variant` and the type's `operators`, plus the field's `options`, `currency` and `resource`. Without it, fields of this type can't be filtered. */
	// biome-ignore lint/suspicious/noExplicitAny: each type's filter has its own props
	filter?: ComponentType<any>;
	/** Shows a value, such as in a table cell @default the value as text */
	display?: ComponentType<FieldDisplayProps>;
	/** Edits a value, such as in `BulkEditor` */
	input?: ComponentType<FieldTypeInputProps>;
	/** Checks a value a form is about to save, blank ones aside: `false` shows the form's `invalidError`, and a message shows in its place */
	validate?: (value: unknown, field: FieldDefinition) => ReactNode;
	/** What counts as no value for a `required` field @default null, undefined, "" and an empty list */
	empty?: (value: unknown) => boolean;
	/** Saves as soon as the input changes in `InlineEdit`, as for a pick from a list, rather than on Enter or when focus leaves */
	saveOnChange?: boolean;
	/** The direction of a first click on its column @default "asc" */
	sortDirection?: "asc" | "desc";
	textAlign?: "left" | "center" | "right";
}

export const blank = (value: unknown) => value === null || value === undefined || value === "";

// One word, such as a reference, a host or an email, keeps both ends when cut, since such values often share their start
const Cut = ({ value }: { value: string }) => (
	<TruncatedText value={value} mode={/\s/.test(value) ? "end" : "middle"} monospace={false} />
);

export function TextDisplay({ value }: FieldDisplayProps) {
	return blank(value) ? emptyValue : <Cut value={String(value)} />;
}

function NumberDisplay({ value }: FieldDisplayProps) {
	return <NumberText value={typeof value === "number" ? value : null} />;
}

function MoneyDisplay({ value, field }: FieldDisplayProps) {
	return <MoneyText value={typeof value === "number" ? value : null} currency={field.currency} />;
}

interface BadgeListProps {
	values: string[];
	labelOf: (value: string) => string;
	renderBadge: (value: string) => ReactElement;
}

// The badges that fit on one line, then "+N" for the rest, which it names in a tooltip and to screen readers
function BadgeList({ values, labelOf, renderBadge }: BadgeListProps) {
	// A single badge renders alone, so a table keeps it whole
	const [first, ...rest] = values;

	if (first !== undefined && rest.length === 0) {
		return renderBadge(first);
	}

	return (
		<OverflowList
			data={values}
			gap="xs"
			minVisibleItems={1}
			renderItem={renderBadge}
			renderOverflow={(hidden) => {
				const names = hidden.map(labelOf).join(", ");

				return (
					<Tooltip label={names} multiline>
						<Badge variant="light" color="neutral" style={{ flexShrink: 0 }}>
							+{hidden.length}
							<VisuallyHidden>: {names}</VisuallyHidden>
						</Badge>
					</Tooltip>
				);
			}}
		/>
	);
}

export function OptionDisplay({ value, field }: FieldDisplayProps) {
	const values = (Array.isArray(value) ? value : [value]).filter((item) => !blank(item)).map(String);
	const labelOf = (item: string) =>
		field.options?.find((option) => String(option.value) === item)?.label ?? humanize(item);
	const { statusNamespace } = field;
	const colors = Object.fromEntries(field.options?.map((option) => [String(option.value), option.color]) ?? []);

	if (values.length === 0) {
		return emptyValue;
	}

	if (statusNamespace === undefined && !field.options?.some((option) => option.color)) {
		return <TruncatedText value={values.map(labelOf).join(", ")} />;
	}

	return (
		<BadgeList
			values={values}
			labelOf={labelOf}
			renderBadge={(item) => (
				<StatusBadge namespace={statusNamespace} colors={colors} value={item}>
					{labelOf(item)}
				</StatusBadge>
			)}
		/>
	);
}

const noLabels: Partial<typeof booleanLabelDefaults> = {};

const useBooleanLabels = () => useProps("BooleanFilter", booleanLabelDefaults, noLabels);

const entities = (options: FieldDefinition["options"]) =>
	options?.map(({ value, label }) => ({ id: String(value), name: label }));

function BooleanDisplay({ value }: FieldDisplayProps) {
	const { yesLabel, noLabel } = useBooleanLabels();

	if (value === true) {
		return yesLabel;
	}

	return value === false ? noLabel : emptyValue;
}

export function DateDisplay({ value }: FieldDisplayProps) {
	return <DateText value={blank(value) ? null : (value as DateLike)} />;
}

export function DateTimeDisplay({ value }: FieldDisplayProps) {
	return <DateText value={blank(value) ? null : (value as DateLike)} format="datetime" />;
}

const code = (value: unknown) => (typeof value === "string" && value !== "" ? value : null);

function useIntlName(type: "region" | "language", value: unknown) {
	const [{ locale }] = useFormatSettings();
	const hydrated = useHydrated();
	const known = code(value);

	return known && hydrated ? intlName(type, known, locale) : known;
}

function CountryDisplay({ value }: FieldDisplayProps) {
	return useIntlName("region", value) ?? emptyValue;
}

function LanguageDisplay({ value }: FieldDisplayProps) {
	return useIntlName("language", value) ?? emptyValue;
}

function TimezoneDisplay({ value }: FieldDisplayProps) {
	const zone = code(value);

	return zone ? intlName("timeZone", zone) : emptyValue;
}

const identifier = (value: unknown, format: (value: string) => string) => {
	const known = code(value);

	return known ? <CopyableText value={format(known)} monospace /> : emptyValue;
};

function IbanDisplay({ value }: FieldDisplayProps) {
	return identifier(value, formatIban);
}

function VatNumberDisplay({ value }: FieldDisplayProps) {
	return identifier(value, formatVatNumber);
}

function SirenDisplay({ value }: FieldDisplayProps) {
	return identifier(value, formatSiren);
}

function SiretDisplay({ value }: FieldDisplayProps) {
	return identifier(value, formatSiret);
}

function AddressDisplay({ value }: FieldDisplayProps) {
	const country = useIntlName("region", (value as AddressValue | null)?.country);

	if (typeof value !== "object" || value === null) {
		return emptyValue;
	}

	const { line1, line2, postalCode, city, region } = value as AddressValue;
	const parts = [line1, line2, [postalCode, city].filter(Boolean).join(" "), region, country].filter(Boolean);

	return parts.length === 0 ? emptyValue : <TruncatedText value={parts.join(", ")} />;
}

function DurationDisplay({ value }: FieldDisplayProps) {
	const [{ locale }] = useFormatSettings();

	return formatDuration(typeof value === "number" ? value : null, locale);
}

const text = (value: unknown) => (typeof value === "string" ? value : "");

function CountryFieldInput(props: FieldTypeInputProps) {
	return <CountrySelect {...inputProps(props)} value={code(props.value)} onChange={props.onChange} />;
}

function CurrencyFieldInput(props: FieldTypeInputProps) {
	return <CurrencySelect {...inputProps(props)} value={code(props.value)} onChange={props.onChange} />;
}

function LanguageFieldInput(props: FieldTypeInputProps) {
	return <LanguageSelect {...inputProps(props)} value={code(props.value)} onChange={props.onChange} />;
}

function TimezoneFieldInput(props: FieldTypeInputProps) {
	return <TimezoneSelect {...inputProps(props)} value={code(props.value)} onChange={props.onChange} />;
}

function IbanFieldInput(props: FieldTypeInputProps) {
	return <IbanInput {...inputProps(props)} value={text(props.value)} onChange={props.onChange} />;
}

function VatNumberFieldInput(props: FieldTypeInputProps) {
	return <VatNumberInput {...inputProps(props)} value={text(props.value)} onChange={props.onChange} />;
}

function SirenFieldInput(props: FieldTypeInputProps) {
	return <SirenInput {...inputProps(props)} value={text(props.value)} onChange={props.onChange} />;
}

function SiretFieldInput(props: FieldTypeInputProps) {
	return <SiretInput {...inputProps(props)} value={text(props.value)} onChange={props.onChange} />;
}

const noAddress: AddressValue = { line1: "", line2: "", postalCode: "", city: "", country: "" };

function AddressFieldInput(props: FieldTypeInputProps) {
	const value = typeof props.value === "object" && props.value !== null ? (props.value as AddressValue) : noAddress;

	return <AddressInput {...inputProps(props)} value={value} onChange={props.onChange} />;
}

function DurationFieldInput(props: FieldTypeInputProps) {
	return (
		<DurationInput
			{...inputProps(props)}
			value={typeof props.value === "number" ? props.value : null}
			onChange={props.onChange}
		/>
	);
}

function TextFieldInput(props: FieldTypeInputProps) {
	return (
		<TextInput
			{...inputProps(props)}
			value={text(props.value)}
			onChange={(event) => props.onChange(event.currentTarget.value)}
		/>
	);
}

const isWebAddress = (value: string) => URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);

function link(value: unknown, href: (value: string) => string | undefined, external?: boolean) {
	const known = code(value);
	const to = known && href(known);

	if (!to) {
		return known ? <Cut value={known} /> : emptyValue;
	}

	return (
		<Anchor
			href={to}
			{...(external && { target: "_blank", rel: "noreferrer" })}
			onClick={(event) => event.stopPropagation()}
		>
			<Cut value={known} />
		</Anchor>
	);
}

function EmailDisplay({ value }: FieldDisplayProps) {
	return link(value, (email) => (isEmail(email) ? `mailto:${email}` : undefined));
}

function UrlDisplay({ value }: FieldDisplayProps) {
	return link(value, (url) => (isWebAddress(url) ? url : undefined), true);
}

function PhoneDisplay({ value }: FieldDisplayProps) {
	return link(value, (phone) => `tel:${phone}`);
}

function TimeDisplay({ value }: FieldDisplayProps) {
	const [{ locale }] = useFormatSettings();

	return formatTime(code(value), locale);
}

function EmailFieldInput(props: FieldTypeInputProps) {
	return (
		<TextInput
			{...inputProps(props)}
			type="email"
			autoComplete="email"
			value={text(props.value)}
			onChange={(event) => props.onChange(event.currentTarget.value)}
		/>
	);
}

function UrlFieldInput(props: FieldTypeInputProps) {
	return (
		<TextInput
			{...inputProps(props)}
			type="url"
			value={text(props.value)}
			onChange={(event) => props.onChange(event.currentTarget.value)}
		/>
	);
}

function PhoneFieldInput(props: FieldTypeInputProps) {
	return <PhoneInput {...inputProps(props)} value={text(props.value)} onChange={(next) => props.onChange(next)} />;
}

function NumberFieldInput(props: FieldTypeInputProps) {
	return (
		<NumberInput
			{...inputProps(props)}
			min={typeof props.field.min === "number" ? props.field.min : undefined}
			max={typeof props.field.max === "number" ? props.field.max : undefined}
			value={typeof props.value === "number" ? props.value : ""}
			onChange={(next) => props.onChange(typeof next === "number" ? next : null)}
		/>
	);
}

function MoneyFieldInput(props: FieldTypeInputProps) {
	return (
		<MoneyInput
			{...inputProps(props)}
			currency={props.field.currency}
			value={typeof props.value === "number" ? props.value : null}
			onChange={props.onChange}
		/>
	);
}

function OptionFieldInput(props: FieldTypeInputProps) {
	return (
		<Select
			{...inputProps(props)}
			data={textOptions(props.field.options)}
			value={blank(props.value) ? null : String(props.value)}
			onChange={(next) => props.onChange(next === null ? null : optionValue(props.field.options, next))}
		/>
	);
}

function LongTextFieldInput(props: FieldTypeInputProps) {
	return (
		<Textarea
			{...inputProps(props)}
			autosize
			minRows={3}
			maxRows={12}
			value={text(props.value)}
			onChange={(event) => props.onChange(event.currentTarget.value)}
		/>
	);
}

const strings = (value: unknown) => (Array.isArray(value) ? value.filter((item) => !blank(item)).map(String) : []);

function MultiOptionFieldInput(props: FieldTypeInputProps) {
	return (
		<MultiSelect
			{...inputProps(props)}
			data={textOptions(props.field.options)}
			value={strings(props.value)}
			onChange={(next) => props.onChange(next.map((text) => optionValue(props.field.options, text)))}
		/>
	);
}

function TagsFieldInput(props: FieldTypeInputProps) {
	return <TagsInput {...inputProps(props)} value={strings(props.value)} onChange={props.onChange} />;
}

function TagsDisplay({ value }: FieldDisplayProps) {
	const tags = strings(value);

	if (tags.length === 0) {
		return emptyValue;
	}

	return (
		<BadgeList
			values={tags}
			labelOf={(tag) => tag}
			renderBadge={(tag) => (
				<Badge variant="light" color="neutral">
					{tag}
				</Badge>
			)}
		/>
	);
}

function parsed(source: string) {
	try {
		return { value: JSON.parse(source) as unknown };
	} catch {
		return null;
	}
}

function JsonFieldInput(props: FieldTypeInputProps) {
	const [draft, setDraft] = useState<string | null>(null);
	const saved = blank(props.value) ? "" : JSON.stringify(props.value, null, 2);

	return (
		<JsonInput
			{...inputProps(props)}
			autosize
			minRows={3}
			maxRows={16}
			value={draft ?? saved}
			error={props.error ?? (draft !== null && draft.trim() !== "" && parsed(draft) === null)}
			onChange={(next) => {
				setDraft(next);

				if (next.trim() === "") {
					return props.onChange(null);
				}

				const result = parsed(next);

				if (result) {
					props.onChange(result.value);
				}
			}}
		/>
	);
}

function JsonDisplay({ value }: FieldDisplayProps) {
	return blank(value) ? emptyValue : <Code style={{ whiteSpace: "nowrap" }}>{JSON.stringify(value)}</Code>;
}

function ColorFieldInput(props: FieldTypeInputProps) {
	return <ColorInput {...inputProps(props)} value={text(props.value)} onChangeEnd={props.onChange} />;
}

function ColorDisplay({ value }: FieldDisplayProps) {
	const colour = text(value);

	if (colour === "") {
		return emptyValue;
	}

	return (
		<Group gap="xs" wrap="nowrap">
			<ColorSwatch color={colour} size="1em" />
			<Code>{colour}</Code>
		</Group>
	);
}

function RelationFieldInput(props: FieldTypeInputProps) {
	const options = entities(props.field.options) ?? [];

	return (
		<EntitySelect
			{...inputProps(props)}
			recents={options}
			search={async (query) => options.filter((option) => option.name.toLowerCase().includes(query.toLowerCase()))}
			value={options.find((option) => !blank(props.value) && option.id === String(props.value)) ?? null}
			onChange={(option) => props.onChange(option ? optionValue(props.field.options, option.id) : null)}
		/>
	);
}

function MultiRelationFieldInput(props: FieldTypeInputProps) {
	const options = entities(props.field.options) ?? [];
	const picked = strings(props.value);

	return (
		<EntityMultiSelect
			{...inputProps(props)}
			recents={options}
			search={async (query) => options.filter((option) => option.name.toLowerCase().includes(query.toLowerCase()))}
			value={options.filter((option) => picked.includes(option.id))}
			onChange={(next) => props.onChange(next.map((option) => optionValue(props.field.options, option.id)))}
		/>
	);
}

function BooleanFieldInput(props: FieldTypeInputProps) {
	const { yesLabel, noLabel } = useBooleanLabels();

	return (
		<Select
			{...inputProps(props)}
			data={[
				{ value: "true", label: yesLabel },
				{ value: "false", label: noLabel },
			]}
			value={typeof props.value === "boolean" ? String(props.value) : null}
			onChange={(next) => props.onChange(next === null ? null : next === "true")}
		/>
	);
}

function CheckboxFieldInput(props: FieldTypeInputProps) {
	const { withAsterisk, placeholder, ...others } = inputProps(props);

	return (
		<Checkbox
			{...others}
			checked={props.value === true}
			onChange={(event) => props.onChange(event.currentTarget.checked)}
		/>
	);
}

function FileFieldInput(props: FieldTypeInputProps) {
	return (
		<FileInput
			{...inputProps(props)}
			accept={props.field.accept}
			clearable
			value={props.value instanceof File ? props.value : null}
			onChange={props.onChange}
		/>
	);
}

function FileDisplay({ value }: FieldDisplayProps) {
	return value instanceof File ? <TruncatedText value={value.name} /> : emptyValue;
}

function RelationFieldFilter({
	options,
	resource: _,
	...props
}: Omit<RelationFilterProps, "options"> & Pick<FieldDefinition, "options" | "resource">) {
	return <RelationFilter {...props} options={entities(options)} />;
}

// The calendars load with the first date field on screen, so an app without dates never downloads them
const DateFilter = lazy(async () => ({ default: (await import("../components/DateFilter/DateFilter")).DateFilter }));
const DateFieldInput = lazy(async () => ({ default: (await import("./DateFieldInput")).DateFieldInput }));
const DateTimeFieldInput = lazy(async () => ({ default: (await import("./DateTimeFieldInput")).DateTimeFieldInput }));
const TimeFieldInput = lazy(async () => ({ default: (await import("./TimeFieldInput")).TimeFieldInput }));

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
	country: {
		operators: fieldOperators.country,
		filter: CountryFilter,
		display: CountryDisplay,
		input: CountryFieldInput,
		saveOnChange: true,
	},
	currency: {
		operators: fieldOperators.currency,
		filter: CurrencyFilter,
		display: TextDisplay,
		input: CurrencyFieldInput,
		saveOnChange: true,
	},
	language: {
		operators: fieldOperators.language,
		filter: LanguageFilter,
		display: LanguageDisplay,
		input: LanguageFieldInput,
		saveOnChange: true,
	},
	timezone: {
		operators: fieldOperators.timezone,
		filter: TimezoneFilter,
		display: TimezoneDisplay,
		input: TimezoneFieldInput,
		saveOnChange: true,
	},
	iban: {
		operators: fieldOperators.iban,
		filter: IbanFilter,
		display: IbanDisplay,
		input: IbanFieldInput,
		validate: (value) => isValidIban(String(value)),
	},
	vat: {
		operators: fieldOperators.vat,
		filter: VatNumberFilter,
		display: VatNumberDisplay,
		input: VatNumberFieldInput,
		validate: (value) => isValidVatNumber(String(value)),
	},
	siren: {
		operators: fieldOperators.siren,
		filter: SirenFilter,
		display: SirenDisplay,
		input: SirenFieldInput,
		validate: (value) => isValidSiren(String(value)),
	},
	siret: {
		operators: fieldOperators.siret,
		filter: SiretFilter,
		display: SiretDisplay,
		input: SiretFieldInput,
		validate: (value) => isValidSiret(String(value)),
	},
	address: {
		operators: fieldOperators.address,
		filter: AddressFilter,
		display: AddressDisplay,
		input: AddressFieldInput,
	},
	duration: {
		operators: fieldOperators.duration,
		filter: DurationFilter,
		display: DurationDisplay,
		input: DurationFieldInput,
		sortDirection: "desc",
		textAlign: "right",
	},
	longtext: {
		operators: fieldOperators.longtext,
		filter: TextFilter,
		display: TextDisplay,
		input: LongTextFieldInput,
	},
	multienum: {
		operators: fieldOperators.multienum,
		filter: EnumFilter,
		display: OptionDisplay,
		input: MultiOptionFieldInput,
	},
	tags: {
		operators: fieldOperators.tags,
		display: TagsDisplay,
		input: TagsFieldInput,
	},
	json: {
		operators: fieldOperators.json,
		display: JsonDisplay,
		input: JsonFieldInput,
	},
	color: {
		operators: fieldOperators.color,
		display: ColorDisplay,
		input: ColorFieldInput,
		validate: (value) => typeof CSS === "undefined" || CSS.supports("color", String(value)),
	},
	checkbox: {
		operators: fieldOperators.checkbox,
		filter: BooleanFilter,
		display: BooleanDisplay,
		input: CheckboxFieldInput,
		empty: (value) => value !== true,
		saveOnChange: true,
	},
	file: {
		operators: fieldOperators.file,
		display: FileDisplay,
		input: FileFieldInput,
	},
	date: {
		operators: fieldOperators.date,
		filter: DateFilter,
		display: DateDisplay,
		input: DateFieldInput,
		sortDirection: "desc",
	},
	datetime: {
		operators: fieldOperators.datetime,
		filter: DateFilter,
		display: DateTimeDisplay,
		input: DateTimeFieldInput,
		sortDirection: "desc",
	},
	email: {
		operators: fieldOperators.email,
		filter: TextFilter,
		display: EmailDisplay,
		input: EmailFieldInput,
		validate: (value) => isEmail(String(value)),
	},
	url: {
		operators: fieldOperators.url,
		filter: TextFilter,
		display: UrlDisplay,
		input: UrlFieldInput,
		validate: (value) => isWebAddress(String(value).trim()),
	},
	phone: {
		operators: fieldOperators.phone,
		filter: TextFilter,
		display: PhoneDisplay,
		input: PhoneFieldInput,
	},
	time: {
		operators: fieldOperators.time,
		display: TimeDisplay,
		input: TimeFieldInput,
	},
	multirelation: {
		operators: fieldOperators.multirelation,
		filter: RelationFieldFilter,
		display: OptionDisplay,
		input: MultiRelationFieldInput,
	},
};

export function useFieldTypes() {
	const { fieldTypes } = useBlocksSettings();

	return useCallback(
		(type: string): FieldTypeDefinition | undefined => fieldTypes[type] ?? builtInFieldTypes[type],
		[fieldTypes],
	);
}

export const filterOf = (field: FieldDefinition, type: FieldTypeDefinition | undefined) =>
	field.filterable ? type?.filter : undefined;

export interface FieldErrorMessages {
	/** Under a required field left empty @default "Required" */
	requiredError?: ReactNode;
	/** Under a value its field type refuses @default "Invalid value" */
	invalidError?: ReactNode;
}

export const fieldErrorDefaults = {
	requiredError: "Required",
	invalidError: "Invalid value",
} satisfies FieldErrorMessages;

export function fieldError<Message = ReactNode>(
	field: FieldDefinition,
	value: unknown,
	fieldType: ReturnType<typeof useFieldTypes>,
	{ requiredError, invalidError }: { requiredError?: Message; invalidError?: Message },
): Message | ReactNode {
	const type = fieldType(field.type);

	if (type?.empty?.(value) ?? (blank(value) || (Array.isArray(value) && value.length === 0))) {
		return field.required ? requiredError : undefined;
	}

	const result = type?.validate?.(value, field);

	if (result === false) {
		return invalidError;
	}

	return result === true ? undefined : result || undefined;
}

export function fieldErrors(
	fields: FieldDefinition[],
	values: unknown,
	fieldType: ReturnType<typeof useFieldTypes>,
	messages: FieldErrorMessages,
) {
	const errors: Record<string, ReactNode> = {};

	for (const field of fields) {
		const error = fieldError(field, readPath(values, field.name), fieldType, messages);

		if (error !== undefined) {
			errors[field.name] = error;
		}
	}

	return errors;
}

export function FieldSuspense({ label, children }: { label?: ReactNode; children: ReactNode }) {
	return <Suspense fallback={<TextInput label={label} disabled />}>{children}</Suspense>;
}

export function FieldFilter({ field, variant }: { field: FieldDefinition; variant: "field" | "chip" }) {
	const type = useFieldTypes()(field.type);
	const Filter = filterOf(field, type);

	if (!Filter || !type) {
		return null;
	}

	return (
		<FieldSuspense label={variant === "field" ? fieldLabel(field) : undefined}>
			{/* eslint-disable-next-line react-hooks/static-components -- an existing component, picked by the field's type */}
			<Filter
				field={field.name}
				label={fieldLabel(field)}
				variant={variant}
				operators={
					field.required
						? type.operators.filter((operator) => operator !== "isEmpty" && operator !== "isNotEmpty")
						: type.operators
				}
				options={field.options}
				currency={field.currency}
				resource={field.resource}
			/>
		</FieldSuspense>
	);
}
