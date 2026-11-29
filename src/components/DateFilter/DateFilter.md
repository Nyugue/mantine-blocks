# DateFilter

<!-- description: Filter on a date range that can stay relative, such as the last 30 days -->

```tsx
import { DateFilter } from "mantine-blocks/dates";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from DateFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type                | Default                                                                          | Description                                                        |
| ------------- | ------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `clearLabel`  | `string`            | `"Clear"`                                                                        | Accessible name of the chip's clear button                         |
| `field`       | `string`            | required                                                                         | The record field it filters, such as "status" or "customer.region" |
| `label`       | `string`            | required                                                                         |                                                                    |
| `placeholder` | `string`            |                                                                                  |                                                                    |
| `presets`     | `DateRangePreset[]` | `Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year` |                                                                    |

<!-- props:end -->
