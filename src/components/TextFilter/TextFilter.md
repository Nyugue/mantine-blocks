# TextFilter

<!-- description: Filter on a text field: contains, is, or is not -->

```tsx
import { TextFilter } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from TextFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                           | Default                                               | Description                                                        |
| ---------------- | ------------------------------ | ----------------------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`     | `string`                       | `"Clear"`                                             | Accessible name of the chip's clear button                         |
| `field`          | `string`                       | required                                              | The record field it filters, such as "status" or "customer.region" |
| `label`          | `string`                       | required                                              |                                                                    |
| `operatorLabel`  | `string`                       | `"Condition"`                                         | Accessible name of the operator menu                               |
| `operatorLabels` | `Record<TextOperator, string>` | `{ contains: "contains", is: "is", isNot: "is not" }` |                                                                    |
| `operators`      | `TextOperator[]`               | `["contains", "is", "isNot"]`                         |                                                                    |
| `placeholder`    | `string`                       |                                                       |                                                                    |

<!-- props:end -->
