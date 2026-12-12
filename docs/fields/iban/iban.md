# IBAN

<!-- description: Bank account numbers: grouped by four, copied, checked -->

An `iban` field holds an IBAN without spaces. `isValidIban` and `formatIban` come from `mantine-blocks`.

```tsx
const fields = [{ name: "iban", label: "IBAN", type: "iban", filterable: true }];
```

## Display

In groups of four, with a copy button.

<!-- demo:display -->

## Filter

Filter on an IBAN field: is or is not the typed IBAN.

```tsx
import { IbanFilter } from "mantine-blocks";
```

<!-- demo:IbanFilter/usage -->

## Input

IBAN field in groups of four, whose length follows the country code.

```tsx
import { IbanInput } from "mantine-blocks";
```

<!-- demo:IbanInput/usage -->

### With @mantine/form

<!-- demo:IbanInput/withForm -->

## Props

### IbanFilter

<!-- props:IbanFilter:start -->

<!-- Generated from IbanFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                 | Default                                                                          | Description                                                        |
| ---------------- | ------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`     | `string`                             | `"Clear"`                                                                        | Accessible name of the clear button                                |
| `field`          | `string`                             | required                                                                         | The record field it filters, such as "status" or "customer.region" |
| `label`          | `string`                             | required                                                                         |                                                                    |
| `operatorLabel`  | `string`                             | `"Condition"`                                                                    | Accessible name of the operator menu                               |
| `operatorLabels` | `Record<IdentifierOperator, string>` | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                    |
| `operators`      | `IdentifierOperator[]`               | `["is", "isNot"]`                                                                |                                                                    |
| `placeholder`    | `string`                             |                                                                                  |                                                                    |

<!-- props:IbanFilter:end -->

### IbanInput

<!-- props:IbanInput:start -->

<!-- Generated from IbanInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                      | Default | Description    |
| -------------- | ------------------------- | ------- | -------------- |
| `defaultValue` | `string`                  |         |                |
| `onChange`     | `(value: string) => void` |         |                |
| `value`        | `string`                  |         | Without spaces |

<!-- props:IbanInput:end -->
