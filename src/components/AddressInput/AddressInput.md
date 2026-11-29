# AddressInput

<!-- description: Postal address fields with a country, and suggestions from your address provider -->

```tsx
import { AddressInput } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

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

<!-- props:end -->
