# VAT number

<!-- description: EU and UK VAT numbers: formatted, copied, checked -->

A `vat` field holds an EU or UK VAT number without spaces. `isValidVatNumber` and `formatVatNumber` come from `mantine-blocks`.

```tsx
const fields = [{ name: "vatNumber", label: "VAT number", type: "vat", filterable: true }];
```

## Display

Grouped, with a copy button.

<!-- demo:display -->

## Filter

Filter on a VAT number field: is or is not the typed number.

```tsx
import { VatNumberFilter } from "mantine-blocks";
```

<!-- demo:VatNumberFilter/usage -->

## Input

VAT number field in capitals, starting with the country code.

```tsx
import { VatNumberInput } from "mantine-blocks";
```

<!-- demo:VatNumberInput/usage -->

### With @mantine/form

<!-- demo:VatNumberInput/withForm -->

## Props

### VatNumberFilter

<!-- props:VatNumberFilter:start -->

<!-- Generated from VatNumberFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                 | Default                                                                          | Description                                                        |
| ---------------- | ------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`     | `string`                             | `"Clear"`                                                                        | Accessible name of the clear button                                |
| `field`          | `string`                             | required                                                                         | The record field it filters, such as "status" or "customer.region" |
| `label`          | `string`                             | required                                                                         |                                                                    |
| `operatorLabel`  | `string`                             | `"Condition"`                                                                    | Accessible name of the operator menu                               |
| `operatorLabels` | `Record<IdentifierOperator, string>` | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                    |
| `operators`      | `IdentifierOperator[]`               | `["is", "isNot"]`                                                                |                                                                    |
| `placeholder`    | `string`                             |                                                                                  |                                                                    |

<!-- props:VatNumberFilter:end -->

### VatNumberInput

<!-- props:VatNumberInput:start -->

<!-- Generated from VatNumberInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                      | Default | Description    |
| -------------- | ------------------------- | ------- | -------------- |
| `defaultValue` | `string`                  |         |                |
| `onChange`     | `(value: string) => void` |         |                |
| `value`        | `string`                  |         | Without spaces |

<!-- props:VatNumberInput:end -->
