# Enum

<!-- description: One of a list of values: shown by its label or as a status badge, filtered by a checklist -->

An `enum` field holds one of its `options`' values.

```tsx
const fields = [
	{ name: "status", label: "Status", type: "enum", options: statuses, statusNamespace: "issue", filterable: true },
];
```

## Display

The option's label, or with a `statusNamespace`, a `StatusBadge` in the colours of the provider's `statuses`.

<!-- demo:display -->

## Filter

Filter on one of a few known values, such as a status.

```tsx
import { EnumFilter } from "mantine-blocks";
```

<!-- demo:EnumFilter/usage -->

## Input

Mantine's `Select` of its `options`.

<!-- demo:input -->

## Props

### EnumFilter

<!-- props:EnumFilter:start -->

<!-- Generated from EnumFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                       | Default                                                                                  | Description                                                            |
| ------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `clearLabel`        | `string`                                   | `"Clear"`                                                                                | Accessible name of the clear button                                    |
| `field`             | `string`                                   | required                                                                                 | The record field it filters, such as "status" or "customer.region"     |
| `label`             | `string`                                   | required                                                                                 |                                                                        |
| `nothingFoundLabel` | `string`                                   | `"No option matches"`                                                                    | Shown when the search matches no option                                |
| `operatorLabel`     | `string`                                   | `"Condition"`                                                                            | Accessible name of the operator menu                                   |
| `operatorLabels`    | `Record<EnumOperator, string>`             | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                        |
| `operators`         | `EnumOperator[]`                           | `["isAnyOf", "isNoneOf"]`                                                                |                                                                        |
| `options`           | `{ value: OptionValue; label: string; }[]` | required                                                                                 | The choices. A number stays a number in the condition.                 |
| `placeholder`       | `string`                                   |                                                                                          |                                                                        |
| `searchPlaceholder` | `string`                                   | `"Search"`                                                                               | Placeholder and accessible name of the search over more than 7 options |

<!-- props:EnumFilter:end -->
