# Country

<!-- description: Countries by ISO code: named in the user's language, picked from a list -->

A `country` field holds an ISO 3166-1 alpha-2 code, such as `FR`.

```tsx
const fields = [{ name: "country", label: "Country", type: "country", filterable: true }];
```

## Display

Its name in the provider's locale.

<!-- demo:display -->

## Filter

Filter on a country field: is or is not any of the picked countries.

```tsx
import { CountryFilter } from "mantine-blocks";
```

<!-- demo:CountryFilter/usage -->

## Input

Searchable list of countries, named in the user's language, with optional flags.

```tsx
import { CountrySelect } from "mantine-blocks";
```

<!-- demo:CountrySelect/usage -->

### With @mantine/form

<!-- demo:CountrySelect/withForm -->

## Props

### CountryFilter

<!-- props:CountryFilter:start -->

<!-- Generated from CountryFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                           | Default                                                                                  | Description                                                                     |
| ------------------- | ------------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `clearLabel`        | `string`                       | `"Clear"`                                                                                | Accessible name of the clear button                                             |
| `field`             | `string`                       | required                                                                                 | The record field it filters, such as "status" or "customer.region"              |
| `label`             | `string`                       | required                                                                                 |                                                                                 |
| `locale`            | `string`                       |                                                                                          | Names and sorts the countries in this language. Replaces the provider's locale. |
| `nothingFoundLabel` | `string`                       | `"No option matches"`                                                                    | Shown when the search matches no option                                         |
| `operatorLabel`     | `string`                       | `"Condition"`                                                                            | Accessible name of the operator menu                                            |
| `operatorLabels`    | `Record<EnumOperator, string>` | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                                 |
| `operators`         | `EnumOperator[]`               | `["isAnyOf", "isNoneOf"]`                                                                |                                                                                 |
| `placeholder`       | `string`                       |                                                                                          |                                                                                 |
| `searchPlaceholder` | `string`                       | `"Search"`                                                                               | Placeholder and accessible name of the search over more than 7 options          |

<!-- props:CountryFilter:end -->

### CountrySelect

<!-- props:CountrySelect:start -->

<!-- Generated from CountrySelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type                                                  | Default           | Description                                                                                                                            |
| ------------- | ----------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `allLabel`    | `string`                                              | `"All countries"` | Heading of the other countries when some are pinned                                                                                    |
| `locale`      | `string`                                              |                   | Names and sorts the options in this language. Replaces the provider's locale.                                                          |
| `pinned`      | `string[]`                                            |                   | Codes listed first, under their own heading                                                                                            |
| `pinnedLabel` | `string`                                              | `"Pinned"`        | Heading of the pinned codes                                                                                                            |
| `withFlags`   | `boolean \| ((country: { iso2: string; }) => string)` |                   | Draws flags: `true` for emoji, which Windows shows as two letters, or a function returning each flag's image URL. `iso2` is lowercase. |

<!-- props:CountrySelect:end -->
