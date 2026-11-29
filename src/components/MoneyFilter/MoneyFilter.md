# MoneyFilter

<!-- description: Filter on an amount in minor units, entered with MoneyInput -->

```tsx
import { MoneyFilter } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from MoneyFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                             | Default                                                                                 | Description                                                                                        |
| ---------------- | -------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `clearLabel`     | `string`                         | `"Clear"`                                                                               | Accessible name of the chip's clear button                                                         |
| `currency`       | `string`                         |                                                                                         | ISO 4217 code of the amounts, in minor units as in `MoneyInput`. Replaces the provider's currency. |
| `field`          | `string`                         | required                                                                                | The record field it filters, such as "status" or "customer.region"                                 |
| `label`          | `string`                         | required                                                                                |                                                                                                    |
| `maxLabel`       | `string`                         | `"Max"`                                                                                 | Placeholder of a range's second field                                                              |
| `minLabel`       | `string`                         | `"Min"`                                                                                 | Placeholder of a range's first field                                                               |
| `operatorLabel`  | `string`                         | `"Condition"`                                                                           | Accessible name of the operator menu                                                               |
| `operatorLabels` | `Record<NumberOperator, string>` | `{ is: "equals", greaterThan: "more than", lessThan: "less than", between: "between" }` |                                                                                                    |
| `operators`      | `NumberOperator[]`               | `["is", "greaterThan", "lessThan", "between"]`                                          |                                                                                                    |

<!-- props:end -->
