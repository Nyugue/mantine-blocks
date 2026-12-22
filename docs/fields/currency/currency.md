# Currency

<!-- description: Currencies by ISO code, picked from a list -->

A `currency` field holds an ISO 4217 code, such as `EUR`.

```tsx
const fields = [{ name: "currency", label: "Currency", type: "currency", filterable: true }];
```

## Display

The code as is.

<!-- demo:display -->

## Filter

Filter on a currency field: is or is not any of the picked currencies.

```tsx
import { CurrencyFilter } from "mantine-blocks";
```

<!-- demo:CurrencyFilter/usage -->

## Input

Searchable list of currencies, named in the user's language.

```tsx
import { CurrencySelect } from "mantine-blocks";
```

<!-- demo:CurrencySelect/usage -->

### With @mantine/form

<!-- demo:CurrencySelect/withForm -->

## Props

### CurrencyFilter

<!-- props:CurrencyFilter:start -->

<!-- Generated from CurrencyFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                           | Default                                                                                  | Description                                                                      |
| ------------------- | ------------------------------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `clearLabel`        | `string`                       | `"Clear"`                                                                                | Accessible name of the clear button                                              |
| `field`             | `string`                       | required                                                                                 | The record field it filters, such as "status" or "customer.region"               |
| `label`             | `string`                       | required                                                                                 |                                                                                  |
| `locale`            | `string`                       |                                                                                          | Names and sorts the currencies in this language. Replaces the provider's locale. |
| `nothingFoundLabel` | `string`                       | `"No option matches"`                                                                    | Shown when the search matches no option                                          |
| `operatorLabel`     | `string`                       | `"Condition"`                                                                            | Accessible name of the operator menu                                             |
| `operatorLabels`    | `Record<EnumOperator, string>` | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                                  |
| `operators`         | `EnumOperator[]`               | `["isAnyOf", "isNoneOf"]`                                                                |                                                                                  |
| `placeholder`       | `string`                       |                                                                                          |                                                                                  |
| `searchPlaceholder` | `string`                       | `"Search"`                                                                               | Placeholder and accessible name of the search over more than 7 options           |

<!-- props:CurrencyFilter:end -->

### CurrencySelect

<!-- props:CurrencySelect:start -->

<!-- Generated from CurrencySelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type       | Default            | Description                                                                   |
| ------------- | ---------- | ------------------ | ----------------------------------------------------------------------------- |
| `allLabel`    | `string`   | `"All currencies"` | Heading of the other currencies when some are pinned                          |
| `locale`      | `string`   |                    | Names and sorts the options in this language. Replaces the provider's locale. |
| `pinned`      | `string[]` |                    | Codes listed first, under their own heading                                   |
| `pinnedLabel` | `string`   | `"Pinned"`         | Heading of the pinned codes                                                   |

<!-- props:CurrencySelect:end -->
