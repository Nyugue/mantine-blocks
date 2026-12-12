# SIRET

<!-- description: French establishment numbers: grouped, copied, checked -->

A `siret` field holds a French establishment's fourteen-digit SIRET. `isValidSiret` and `formatSiret` come from `mantine-blocks`.

```tsx
const fields = [{ name: "siret", label: "SIRET", type: "siret", filterable: true }];
```

## Display

Grouped, with a copy button.

<!-- demo:display -->

## Filter

Filter on a SIRET field: is or is not the typed SIRET.

```tsx
import { SiretFilter } from "mantine-blocks";
```

<!-- demo:SiretFilter/usage -->

## Input

Field for the 14-digit SIRET of a French company's establishment.

```tsx
import { SiretInput } from "mantine-blocks";
```

<!-- demo:SiretInput/usage -->

### With @mantine/form

<!-- demo:SiretInput/withForm -->

## Props

### SiretFilter

<!-- props:SiretFilter:start -->

<!-- Generated from SiretFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                 | Default                                                                          | Description                                                        |
| ---------------- | ------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`     | `string`                             | `"Clear"`                                                                        | Accessible name of the clear button                                |
| `field`          | `string`                             | required                                                                         | The record field it filters, such as "status" or "customer.region" |
| `label`          | `string`                             | required                                                                         |                                                                    |
| `operatorLabel`  | `string`                             | `"Condition"`                                                                    | Accessible name of the operator menu                               |
| `operatorLabels` | `Record<IdentifierOperator, string>` | `{ is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                    |
| `operators`      | `IdentifierOperator[]`               | `["is", "isNot"]`                                                                |                                                                    |
| `placeholder`    | `string`                             |                                                                                  |                                                                    |

<!-- props:SiretFilter:end -->

### SiretInput

<!-- props:SiretInput:start -->

<!-- Generated from SiretInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                      | Default | Description    |
| -------------- | ------------------------- | ------- | -------------- |
| `defaultValue` | `string`                  |         |                |
| `onChange`     | `(value: string) => void` |         |                |
| `value`        | `string`                  |         | Without spaces |

<!-- props:SiretInput:end -->
