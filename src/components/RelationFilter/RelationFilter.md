# RelationFilter

<!-- description: Filter on related records, such as an assignee, picked by search -->

```tsx
import { RelationFilter } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RelationFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                         | Default                                 | Description                                                                   |
| ---------------- | -------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------- |
| `clearLabel`     | `string`                                     | `"Clear"`                               | Accessible name of the chip's clear button                                    |
| `field`          | `string`                                     | required                                | The record field it filters, such as "status" or "customer.region"            |
| `label`          | `string`                                     | required                                |                                                                               |
| `operatorLabel`  | `string`                                     | `"Condition"`                           | Accessible name of the operator menu                                          |
| `operatorLabels` | `Record<RelationOperator, string>`           | `{ isAnyOf: "is", isNoneOf: "is not" }` |                                                                               |
| `operators`      | `RelationOperator[]`                         | `["isAnyOf", "isNoneOf"]`               |                                                                               |
| `options`        | `EntityOption[]`                             |                                         | Records listed before anything is typed, such as the team's members           |
| `placeholder`    | `string`                                     |                                         |                                                                               |
| `search`         | `(query: string) => Promise<EntityOption[]>` |                                         | Finds records for the typed text. Without it, `options` are searched by name. |

<!-- props:end -->
