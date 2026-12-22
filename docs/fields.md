A field describes one value of your records. `FilterScope` and `ViewScope` take a list of fields, which their filters, `useFieldColumns`, `BulkEditor` and `ExportDialog` read. `SchemaForm` and `InlineEdit` take fields as props. A field's type decides how the blocks filter, show and edit its values.

## Field definition

```tsx
import type { FieldDefinition } from "mantine-blocks";

const orderStatuses = [
	{ value: "pending", label: "Pending" },
	{ value: "paid", label: "Paid" },
	{ value: "canceled", label: "Canceled" },
];

const orderFields: FieldDefinition[] = [
	{ name: "id", label: "Order", type: "text", filterable: true },
	{ name: "customer.name", label: "Customer", type: "text", sortable: true, filterable: true },
	{ name: "status", label: "Status", type: "enum", options: orderStatuses, statusNamespace: "order", filterable: true },
	{ name: "total", label: "Total", type: "money", currency: "EUR", sortable: true },
	{ name: "placedAt", label: "Placed", type: "datetime", sortable: true, filterable: true },
];
```

| Key               | Effect                                                                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`            | The record's key, or a dot path such as `customer.name`. Conditions and sorts name the field by it.                                                                                                        |
| `label`           | Names the field in filters, column headers and form inputs                                                                                                                                                 |
| `type`            | A [built-in type](#built-in-types), or one your `BlocksProvider` registers in `fieldTypes`                                                                                                                 |
| `options`         | The `{ value, label }` choices of an enum, a multi-enum or a relation. An enum's may take a `color` and a `stage`: `todo`, `started`, `done` or `canceled`, where a record with that value is in its life. |
| `resource`        | The resource a relation's records come from, for a field type that loads them, such as mantine-admin-kit's                                                                                                 |
| `currency`        | A money field's ISO 4217 code, or else the `currency` of `BlocksProvider`'s formats                                                                                                                        |
| `statusNamespace` | Shows an enum's values as `StatusBadge`s, in the colours of `BlocksProvider`'s `statuses` under this name                                                                                                  |
| `sortable`        | Your backend can sort by it, so its column header sorts                                                                                                                                                    |
| `filterable`      | Your backend can filter by it, so filter bars, the builder and its column offer it                                                                                                                         |
| `required`        | A form refuses to save without a value, and marks its label                                                                                                                                                |
| `description`     | Under its input in a form, such as what the value is used for                                                                                                                                              |
| `placeholder`     | In its empty input in a form                                                                                                                                                                               |
| `disabled`        | A form shows it without letting it change, and `RecordDetails` doesn't edit it in place                                                                                                                    |
| `min`, `max`      | The lowest and highest number or date its input takes                                                                                                                                                      |
| `accept`          | The files a `file` input offers, such as "application/pdf"                                                                                                                                                 |
| `visibleWhen`     | A form shows, checks and saves it only while this returns true for its values                                                                                                                              |

## Built-in types

| Type                                    | Operators                                  | Filter            | Display                                                       | Input                    |
| --------------------------------------- | ------------------------------------------ | ----------------- | ------------------------------------------------------------- | ------------------------ |
| [`text`](fields/text)                   | `contains`, `is`, `isNot`                  | `TextFilter`      | `TruncatedText`                                               | `TextInput`              |
| [`number`](fields/number)               | `is`, `greaterThan`, `lessThan`, `between` | `NumberFilter`    | `NumberText`                                                  | `NumberInput`            |
| [`money`](fields/money)                 | As `number`                                | `MoneyFilter`     | `MoneyText`, in the field's currency                          | `MoneyInput`             |
| [`enum`](fields/enum)                   | `isAnyOf`, `isNoneOf`                      | `EnumFilter`      | The option's label, or a `StatusBadge` with `statusNamespace` | `Select`                 |
| [`relation`](fields/relation)           | `isAnyOf`, `isNoneOf`                      | `RelationFilter`  | As `enum`                                                     | `EntitySelect`           |
| [`boolean`](fields/boolean)             | `isTrue`, `isFalse`                        | `BooleanFilter`   | `BooleanFilter`'s `yesLabel` or `noLabel`                     | A `Select` of yes and no |
| [`date`](fields/date)                   | `within`                                   | None              | `DateText`                                                    | None                     |
| [`datetime`](fields/date)               | `within`                                   | None              | `DateText` with the time                                      | None                     |
| [`country`](fields/country)             | `isAnyOf`, `isNoneOf`                      | `CountryFilter`   | The country's name                                            | `CountrySelect`          |
| [`currency`](fields/currency)           | `isAnyOf`, `isNoneOf`                      | `CurrencyFilter`  | The code                                                      | `CurrencySelect`         |
| [`language`](fields/language)           | `isAnyOf`, `isNoneOf`                      | `LanguageFilter`  | The language's name                                           | `LanguageSelect`         |
| [`timezone`](fields/timezone)           | `isAnyOf`, `isNoneOf`                      | `TimezoneFilter`  | The zone's name                                               | `TimezoneSelect`         |
| [`iban`](fields/iban)                   | `is`, `isNot`                              | `IbanFilter`      | `CopyableText`, formatted                                     | `IbanInput`              |
| [`vat`](fields/vat)                     | `is`, `isNot`                              | `VatNumberFilter` | `CopyableText`, formatted                                     | `VatNumberInput`         |
| [`siren`](fields/siren)                 | `is`, `isNot`                              | `SirenFilter`     | `CopyableText`, formatted                                     | `SirenInput`             |
| [`siret`](fields/siret)                 | `is`, `isNot`                              | `SiretFilter`     | `CopyableText`, formatted                                     | `SiretInput`             |
| [`address`](fields/address)             | `contains`                                 | `AddressFilter`   | Its parts on one line                                         | `AddressInput`           |
| [`duration`](fields/duration)           | As `number`                                | `DurationFilter`  | `formatDuration`                                              | `DurationInput`          |
| [`longtext`](fields/longtext)           | `contains`                                 | `TextFilter`      | `TruncatedText`                                               | `Textarea`               |
| [`multienum`](fields/multienum)         | `isAnyOf`, `isNoneOf`                      | `EnumFilter`      | As `enum`, for each value                                     | `MultiSelect`            |
| [`tags`](fields/tags)                   | None                                       | None              | Pills                                                         | `TagsInput`              |
| [`json`](fields/json)                   | None                                       | None              | One line of code                                              | `JsonInput`              |
| [`color`](fields/color)                 | None                                       | None              | A swatch and the code                                         | `ColorInput`             |
| [`checkbox`](fields/checkbox)           | `isTrue`, `isFalse`                        | `BooleanFilter`   | As `boolean`                                                  | `Checkbox`               |
| [`file`](fields/file)                   | None                                       | None              | The file's name                                               | `FileInput`              |
| [`email`](fields/email)                 | As `text`                                  | `TextFilter`      | A `mailto:` link                                              | `TextInput`              |
| [`url`](fields/url)                     | As `text`                                  | `TextFilter`      | A link                                                        | `TextInput`              |
| [`phone`](fields/phone)                 | As `text`                                  | `TextFilter`      | A `tel:` link                                                 | `PhoneInput`             |
| [`time`](fields/time)                   | None                                       | None              | `formatTime`                                                  | `TimePicker`             |
| [`multirelation`](fields/multirelation) | `isAnyOf`, `isNoneOf`                      | `RelationFilter`  | As `relation`, for each value                                 | `EntityMultiSelect`      |

Every type with operators but `boolean`, `checkbox`, `date` and `datetime` also has `isEmpty` and `isNotEmpty`, which filters offer for the fields that aren't `required`.

Each type's page shows its filter, its input and how it displays a value, with their props.

Number, money, duration, date and datetime columns sort descending on a first click, and numbers, amounts and durations align right. A field is filtered only with `filterable: true`, and a type without a filter can't be filtered, and one without an input can't be edited: `SchemaForm` and `BulkEditor` leave its fields out, and `InlineEdit` only shows them. The `iban`, `vat`, `siren`, `siret` and `color` types check the value a form saves.

A filter sets one condition, `{ field, operator, value }`, and `useFilters` returns the conditions in `where`, joined in `{ and: [...] }` or `{ or: [...] }` groups. Amounts are in the currency's minor unit, as in `MoneyText`.

| Operator                  | Value                                                                                                                                                                                                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contains`, `isNot`       | Text, which `contains` looks for in every part of an address                                                                                                                                                                                                                       |
| `is`                      | Text, or a number for numbers and amounts                                                                                                                                                                                                                                          |
| `greaterThan`, `lessThan` | A number                                                                                                                                                                                                                                                                           |
| `between`                 | `[min, max]`, with `null` for an open end                                                                                                                                                                                                                                          |
| `within`                  | Days such as `{ from: "2026-11-01", to: "2026-11-30" }`, or a period such as `{ last: 7, unit: "day" }`, `{ current: "month" }`, `{ previous: "quarter" }` or `{ before: { current: "day" } }`, every day before one, which `resolveFilters` from `mantine-blocks` turns into days |
| `isAnyOf`, `isNoneOf`     | A list of option values                                                                                                                                                                                                                                                            |
| `isTrue`, `isFalse`       | None                                                                                                                                                                                                                                                                               |
| `isEmpty`, `isNotEmpty`   | None. A field is empty when it's `null`, `undefined`, `""` or an empty list                                                                                                                                                                                                        |

## Replace a type

A type in `fieldTypes` replaces the built-in type of the same name. Spread `builtInFieldTypes` to change part of one, such as its operators when your API has no negative filters. `FilterBar`, `AdvancedFilterBuilder` and column filters then offer only those:

```tsx
import { builtInFieldTypes } from "mantine-blocks";

const fieldTypes = {
	text: { ...builtInFieldTypes.text, operators: ["contains", "is"] },
	enum: { ...builtInFieldTypes.enum, operators: ["isAnyOf"] },
};
```

## A type of your own

Give `fieldTypes` a `FieldTypeDefinition` under a name of your own, and use that name as a field's `type`:

| Key             | Effect                                                                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `operators`     | The operators its filter offers. `AdvancedFilterBuilder` starts a new condition with the first.                                                                                                                    |
| `filter`        | Takes `field`, `label`, `variant` and `operators`, plus the field's `options`, `currency` and `resource`, as the built-in filters do. One of your own reads and sets its condition with `useFieldCondition(field)` |
| `display`       | Shows a value, such as in a table cell, from `value` and `field`. Without it, the value shows as text.                                                                                                             |
| `input`         | Edits a value in `SchemaForm`, `BulkEditor` and `InlineEdit`, from `field`, `label`, `aria-label`, `value`, `onChange` and `error`                                                                                 |
| `validate`      | Checks a value a form is about to save, from `value` and `field`: `false` shows the form's `invalidError`, and a message shows in its place                                                                        |
| `saveOnChange`  | `InlineEdit` saves as soon as the input changes, as for a pick from a list, rather than on Enter or when focus leaves                                                                                              |
| `sortDirection` | The direction of a first click on its column, `asc` by default                                                                                                                                                     |
| `textAlign`     | Its column's alignment                                                                                                                                                                                             |

```tsx
import { Anchor, TextInput } from "@mantine/core";
import {
	type FieldDefinition,
	type FieldDisplayProps,
	type FieldTypeDefinition,
	type FieldTypeInputProps,
	TextFilter,
} from "mantine-blocks";

function EmailDisplay({ value }: FieldDisplayProps) {
	return (
		typeof value === "string" && (
			<Anchor href={`mailto:${value}`} size="sm">
				{value}
			</Anchor>
		)
	);
}

function EmailInput({ label, "aria-label": ariaLabel, value, onChange, error }: FieldTypeInputProps) {
	return (
		<TextInput
			type="email"
			label={label}
			aria-label={ariaLabel}
			error={error}
			value={typeof value === "string" ? value : ""}
			onChange={(event) => onChange(event.currentTarget.value)}
		/>
	);
}

const emailFieldType: FieldTypeDefinition = {
	operators: ["contains", "is"],
	filter: TextFilter,
	display: EmailDisplay,
	input: EmailInput,
	validate: (value) => /^\S+@\S+\.\S+$/.test(String(value)) || "Enter an email address",
};

const fieldTypes = { email: emailFieldType };

const customerFields: FieldDefinition[] = [{ name: "billingEmail", label: "Billing email", type: "email" }];
```

A form of your own finds a field's type with `useFieldTypes()`, a lookup by name over `fieldTypes` and the built-in types, and checks a value as `SchemaForm` does with `fieldError(field, value, fieldType, { requiredError, invalidError })`, which gives the message to show, or `undefined`.

## Styles API

Every filter takes the same selectors, with its own name in its static classes, such as `mantine-TextFilter-value`. `CountryFilter`, `CurrencyFilter`, `LanguageFilter` and `TimezoneFilter` render an `EnumFilter`, so they also get its classes and the theme's `EnumFilter` styles.

| Selector   | Element                                                       |
| ---------- | ------------------------------------------------------------- |
| `root`     | The labelled field, or the chip                               |
| `label`    | The field's label, or the chip's field name                   |
| `operator` | The operator menu                                             |
| `value`    | The input that edits the value                                |
| `range`    | The two inputs of `between`, for numbers, money and durations |
| `clear`    | The chip's clear button                                       |
| `lock`     | The lock in its place, on a chip that can't be cleared        |
