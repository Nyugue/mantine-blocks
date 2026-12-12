# Address

<!-- description: Postal addresses: on one line in tables, searched in any part, typed with suggestions -->

An `address` field holds an `AddressValue`: two lines, a postal code, a city, an optional region and a country code.

```tsx
const fields = [{ name: "address", label: "Address", type: "address", filterable: true }];
```

## Display

Its parts on one line, with the country's name, cut with `TruncatedText` when it's long.

<!-- demo:display -->

## Filter

Filter on an address field: any part of it contains the text.

```tsx
import { AddressFilter } from "mantine-blocks";
```

<!-- demo:AddressFilter/usage -->

## Input

Postal address fields with a country, and suggestions from your address provider.

```tsx
import { AddressInput } from "mantine-blocks";
```

<!-- demo:AddressInput/usage -->

### With @mantine/form

<!-- demo:AddressInput/withForm -->

## Props

### AddressFilter

<!-- props:AddressFilter:start -->

<!-- Generated from AddressFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                              | Default                                                                     | Description                                                        |
| ---------------- | --------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`     | `string`                          | `"Clear"`                                                                   | Accessible name of the clear button                                |
| `field`          | `string`                          | required                                                                    | The record field it filters, such as "status" or "customer.region" |
| `label`          | `string`                          | required                                                                    |                                                                    |
| `operatorLabel`  | `string`                          | `"Condition"`                                                               | Accessible name of the operator menu                               |
| `operatorLabels` | `Record<AddressOperator, string>` | `{ contains: "contains", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                    |
| `operators`      | `AddressOperator[]`               | `["contains"]`                                                              |                                                                    |
| `placeholder`    | `string`                          |                                                                             |                                                                    |

<!-- props:AddressFilter:end -->

### AddressInput

<!-- props:AddressInput:start -->

<!-- Generated from AddressInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                              | Default            | Description                                                                                                             |
| ----------------- | ------------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `cityLabel`       | `string`                                          | `"City"`           |                                                                                                                         |
| `countryLabel`    | `string`                                          | `"Country"`        |                                                                                                                         |
| `defaultValue`    | `AddressValue`                                    |                    |                                                                                                                         |
| `description`     | `React.ReactNode`                                 |                    |                                                                                                                         |
| `error`           | `React.ReactNode`                                 |                    | Shown under the fields                                                                                                  |
| `label`           | `React.ReactNode`                                 |                    | Shown above the fields                                                                                                  |
| `line1Label`      | `string`                                          | `"Address"`        |                                                                                                                         |
| `line2Label`      | `string`                                          | `"Address line 2"` |                                                                                                                         |
| `onChange`        | `(value: AddressValue) => void`                   |                    |                                                                                                                         |
| `onSearch`        | `(query: string) => Promise<AddressSuggestion[]>` |                    | Suggests addresses while the first line is typed, from a provider such as Google Places, Mapbox or France's address API |
| `postalCodeLabel` | `string`                                          | `"Postal code"`    |                                                                                                                         |
| `regionLabel`     | `string`                                          | `"Region"`         |                                                                                                                         |
| `required`        | `boolean`                                         |                    | Marks every field but the second line as required                                                                       |
| `value`           | `AddressValue`                                    |                    |                                                                                                                         |
| `withRegion`      | `boolean`                                         |                    | Adds a field for the state, province or prefecture, which addresses in the US, Canada or Japan need                     |

<!-- props:AddressInput:end -->

## Styles API

### AddressInput

| Selector | Element                      |
| -------- | ---------------------------- |
| `root`   | The wrapper with the label   |
| `body`   | The fields                   |
| `row`    | The postal code and the city |
| `field`  | Each input                   |

### AddressFilter

The filters' selectors, listed in [Fields](fields#styles-api).
