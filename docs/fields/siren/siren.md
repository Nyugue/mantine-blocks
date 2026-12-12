# SIREN

<!-- description: French company numbers: grouped, copied, checked -->

A `siren` field holds a French company's nine-digit SIREN. `isValidSiren` and `formatSiren` come from `mantine-blocks`.

```tsx
const fields = [{ name: "siren", label: "SIREN", type: "siren", filterable: true }];
```

## Display

In groups of three, with a copy button.

<!-- demo:display -->

## Filter

Filter on a SIREN field: is or is not the typed SIREN.

```tsx
import { SirenFilter } from "mantine-blocks";
```

<!-- demo:SirenFilter/usage -->

## Input

Field for a French company's 9-digit SIREN.

```tsx
import { SirenInput } from "mantine-blocks";
```

<!-- demo:SirenInput/usage -->

### With @mantine/form

<!-- demo:SirenInput/withForm -->

## Props

### SirenFilter

<!-- props:SirenFilter:start -->

<!-- Generated from SirenFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                 | Default                                                                          | Description                                                        |
| ---------------- | ------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`     | `string`                             | `"Clear"`                                                                        | Accessible name of the clear button                                |
| `field`          | `string`                             | required                                                                         | The record field it filters, such as "status" or "customer.region" |
| `label`          | `string`                             | required                                                                         |                                                                    |
| `operatorLabel`  | `string`                             | `"Condition"`                                                                    | Accessible name of the operator menu                               |
| `operatorLabels` | `Record<IdentifierOperator, string>` | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                    |
| `operators`      | `IdentifierOperator[]`               | `["is", "isNot"]`                                                                |                                                                    |
| `placeholder`    | `string`                             |                                                                                  |                                                                    |

<!-- props:SirenFilter:end -->

### SirenInput

<!-- props:SirenInput:start -->

<!-- Generated from SirenInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                      | Default | Description    |
| -------------- | ------------------------- | ------- | -------------- |
| `defaultValue` | `string`                  |         |                |
| `onChange`     | `(value: string) => void` |         |                |
| `value`        | `string`                  |         | Without spaces |

<!-- props:SirenInput:end -->
