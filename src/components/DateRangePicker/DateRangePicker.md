# DateRangePicker

<!-- description: Presets, two date fields and a calendar to pick a range, which can stay relative to today -->

```tsx
import { DateRangePicker } from "mantine-blocks/dates";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

<!-- Generated from DateRangePicker.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                                 | Default                                                                          | Description                                                                                         |
| -------------- | ------------------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `defaultValue` | `DateRange \| null`                  |                                                                                  |                                                                                                     |
| `description`  | `React.ReactNode`                    |                                                                                  |                                                                                                     |
| `error`        | `React.ReactNode`                    |                                                                                  |                                                                                                     |
| `fromLabel`    | `string`                             | `"From"`                                                                         |                                                                                                     |
| `label`        | `React.ReactNode`                    |                                                                                  |                                                                                                     |
| `onChange`     | `(value: DateRange \| null) => void` |                                                                                  |                                                                                                     |
| `presets`      | `DateRangePreset[]`                  | `Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year` |                                                                                                     |
| `toLabel`      | `string`                             | `"To"`                                                                           |                                                                                                     |
| `value`        | `DateRange \| null`                  |                                                                                  | Fixed dates, or a period such as the last 30 days that stays relative to today. `null` is any date. |

<!-- props:end -->
