# DateRangeInput

<!-- description: Field that shows a date range and opens DateRangePicker to change it -->

```tsx
import { DateRangeInput } from "mantine-blocks/dates";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

<!-- Generated from DateRangeInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                                       | Default                                                                          | Description                                                                                         |
| -------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `clearable`    | `boolean`                                                  |                                                                                  | Adds a button that clears the range                                                                 |
| `clearLabel`   | `string`                                                   | `"Clear"`                                                                        | Accessible name of the clear button                                                                 |
| `defaultValue` | `DateRange \| null`                                        |                                                                                  |                                                                                                     |
| `fromLabel`    | `string`                                                   | `"From"`                                                                         |                                                                                                     |
| `onChange`     | `(value: DateRange \| null) => void`                       |                                                                                  |                                                                                                     |
| `placeholder`  | `string`                                                   |                                                                                  |                                                                                                     |
| `popoverProps` | `Omit<PopoverProps, "children" \| "onChange" \| "opened">` |                                                                                  |                                                                                                     |
| `presets`      | `DateRangePreset[]`                                        | `Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year` |                                                                                                     |
| `toLabel`      | `string`                                                   | `"To"`                                                                           |                                                                                                     |
| `value`        | `DateRange \| null`                                        |                                                                                  | Fixed dates, or a period such as the last 30 days that stays relative to today. `null` is any date. |

<!-- props:end -->
