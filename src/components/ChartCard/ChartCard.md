# ChartCard

<!-- description: A panel around your chart that keeps its height while it loads, fails or has nothing to show -->

```tsx
import { ChartCard } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ChartCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                           | Default                                       | Description                                                                                                |
| -------------- | ------------------------------ | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `chartHeight`  | `number`                       | `240`                                         | Height of the chart, which the loading, error and empty states keep                                        |
| `children`     | `React.ReactNode`              |                                               | The chart, such as an `AreaChart` from `@mantine/charts`                                                   |
| `description`  | `React.ReactNode`              |                                               | Shown under the title                                                                                      |
| `empty`        | `boolean`                      |                                               | Shows the empty state in place of the chart                                                                |
| `error`        | `{ message: string; } \| null` |                                               | Shows the error with its message in place of the chart                                                     |
| `href`         | `string`                       |                                               | Adds a link next to the title, such as one from `filtersHref` that opens the list page on the same filters |
| `ignored`      | `string[]`                     |                                               | The dashboard filters it doesn't follow, from `useFilters`                                                 |
| `ignoredLabel` | `(fields: string) => string`   | `` (fields) => `Not filtered by ${fields}` `` |                                                                                                            |
| `linkLabel`    | `string`                       | `"View all"`                                  |                                                                                                            |
| `loading`      | `boolean`                      |                                               | Shows a skeleton in place of the chart                                                                     |
| `onRetry`      | `() => void`                   |                                               | Adds a retry button to the error                                                                           |
| `title`        | `React.ReactNode`              | required                                      | A level 2 heading                                                                                          |

<!-- props:end -->
