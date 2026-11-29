# EnumFilter

<!-- description: Filter on one of a few known values, such as a status -->

```tsx
import { EnumFilter } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from EnumFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                  | Default                                 | Description                                                        |
| ---------------- | ------------------------------------- | --------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`     | `string`                              | `"Clear"`                               | Accessible name of the clear button                                |
| `field`          | `string`                              | required                                | The record field it filters, such as "status" or "customer.region" |
| `label`          | `string`                              | required                                |                                                                    |
| `operatorLabel`  | `string`                              | `"Condition"`                           | Accessible name of the operator menu                               |
| `operatorLabels` | `Record<EnumOperator, string>`        | `{ isAnyOf: "is", isNoneOf: "is not" }` |                                                                    |
| `operators`      | `EnumOperator[]`                      | `["isAnyOf", "isNoneOf"]`               |                                                                    |
| `options`        | `{ value: string; label: string; }[]` | required                                |                                                                    |
| `placeholder`    | `string`                              |                                         |                                                                    |

<!-- props:end -->
