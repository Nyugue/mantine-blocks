# Duration

<!-- description: Durations in minutes: shown rounded, compared by a filter, typed in a chosen unit -->

A `duration` field holds a number of minutes, aligned right in tables.

```tsx
const fields = [{ name: "estimate", label: "Estimate", type: "duration", filterable: true }];
```

## Display

Formatted by `formatDuration` in the provider's locale, such as 1h 30m.

<!-- demo:display -->

## Filter

Filter on a duration field: equal to, more or less than, or between durations.

```tsx
import { DurationFilter } from "mantine-blocks";
```

<!-- demo:DurationFilter/usage -->

## Input

Duration field in minutes, typed in the unit the user picks.

```tsx
import { DurationInput } from "mantine-blocks";
```

<!-- demo:DurationInput/usage -->

### With @mantine/form

<!-- demo:DurationInput/withForm -->

## Props

### DurationFilter

<!-- props:DurationFilter:start -->

<!-- Generated from DurationFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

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
| `units`          | `DurationUnit[]`                 | `["minute", "hour", "day"]`                                                                                   | Units in the input's menu, as in `DurationInput`                       |

<!-- props:DurationFilter:end -->

### DurationInput

<!-- props:DurationInput:start -->

<!-- Generated from DurationInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                              | Default                     | Description                                                                                                          |
| -------------- | --------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `defaultValue` | `number \| null`                  |                             |                                                                                                                      |
| `locale`       | `string`                          |                             | Names the units in this language. Replaces the provider's locale.                                                    |
| `onChange`     | `(value: number \| null) => void` |                             |                                                                                                                      |
| `unitLabel`    | `string`                          | `"Unit"`                    | Accessible name of the unit menu                                                                                     |
| `units`        | `DurationUnit[]`                  | `["minute", "hour", "day"]` | Units in the menu. The field starts in the largest one that divides the value, and picking another keeps the number. |
| `value`        | `number \| null`                  |                             | In minutes, as in `formatDuration`                                                                                   |

<!-- props:DurationInput:end -->
