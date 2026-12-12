# Number

<!-- description: Numbers: formatted in the user's locale, compared by a filter -->

A `number` field holds a number, aligned right in tables.

```tsx
const fields = [{ name: "estimate", label: "Estimate", type: "number", filterable: true }];
```

## Display

A number in the user's locale, with tabular figures.

```tsx
import { NumberText } from "mantine-blocks";
```

<!-- demo:NumberText/usage -->

## Filter

Filter on a number: equals, more than, less than, or between.

```tsx
import { NumberFilter } from "mantine-blocks";
```

<!-- demo:NumberFilter/usage -->

## Input

Mantine's `NumberInput`, within the field's `min` and `max`.

<!-- demo:input -->

## Props

### NumberText

<!-- props:NumberText:start -->

<!-- Generated from NumberText.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop       | Type             | Default  | Description                                                                                                            |
| ---------- | ---------------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| `compact`  | `boolean`        |          | 1.2M instead of 1,234,567                                                                                              |
| `decimals` | `number`         |          | Fixed number of fraction digits                                                                                        |
| `forms`    | `CountForms`     |          | The noun after the number, in the plural form the locale picks: `{ one: "issue", other: "issues" }` reads "141 issues" |
| `locale`   | `string`         |          | Replaces the provider's locale                                                                                         |
| `value`    | `number \| null` | required |                                                                                                                        |

<!-- props:NumberText:end -->

### NumberFilter

<!-- props:NumberFilter:start -->

<!-- Generated from NumberFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                             | Default                                                                                                       | Description                                                            |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `clearLabel`     | `string`                         | `"Clear"`                                                                                                     | Accessible name of the clear button                                    |
| `field`          | `string`                         | required                                                                                                      | The record field it filters, such as "status" or "customer.region"     |
| `label`          | `string`                         | required                                                                                                      |                                                                        |
| `maxLabel`       | `string`                         | `"Max"`                                                                                                       | Placeholder of a range's second field, and part of its accessible name |
| `minLabel`       | `string`                         | `"Min"`                                                                                                       | Placeholder of a range's first field, and part of its accessible name  |
| `operatorLabel`  | `string`                         | `"Condition"`                                                                                                 | Accessible name of the operator menu                                   |
| `operatorLabels` | `Record<NumberOperator, string>` | `{ is: "=", greaterThan: ">", lessThan: "<", between: "↔", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                        |
| `operators`      | `NumberOperator[]`               | `["is", "greaterThan", "lessThan", "between"]`                                                                |                                                                        |

<!-- props:NumberFilter:end -->
