# MetricCard

<!-- description: One metric as a card: a number with its change and a sparkline, or any chart, which loads, fails and links the same way -->

```tsx
import { MetricCard } from "mantine-blocks";
```

## Usage

`data` is a number or rows. Given rows, a number shows the last one or their sum, and `sparkline` draws them.

<!-- demo:usage -->

## Chart

A `type` other than `"number"` draws `data` as that chart, in a panel that keeps its height while it loads, fails or has nothing to show.

<!-- demo:chart -->

## Props

<!-- props:start -->

<!-- Generated from MetricCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                           | Default                                        | Description                                                                                                                                                                                                          |
| ------------------ | ------------------------------ | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `aggregate`        | `"last" \| "sum"`              | `"last"`                                       | The number its rows give: the last one or their sum                                                                                                                                                                  |
| `chartHeight`      | `number`                       | `240`                                          |                                                                                                                                                                                                                      |
| `chartProps`       | `Record<string, unknown>`      |                                                | Props of the type's own chart, such as a gauge's `max` or a bar chart's `type: "stacked"`                                                                                                                            |
| `children`         | `React.ReactNode`              |                                                | A value or a chart of your own, in place of the one `data` gives                                                                                                                                                     |
| `currency`         | `string`                       |                                                | ISO 4217 code of money values. Replaces the provider's currency.                                                                                                                                                     |
| `data`             | `unknown`                      |                                                | A number, in the currency's minor unit for money, or what the chart takes, usually rows. A number given rows shows their `aggregate`.                                                                                |
| `dataKey`          | `string`                       | `"name"`                                       | The key of each row that names its bar, point, slice or day, and the x of a scatter or bubble chart                                                                                                                  |
| `delta`            | `number \| null`               |                                                | The change as a fraction, in place of the one `previous` gives                                                                                                                                                       |
| `deltaLabel`       | `string`                       |                                                | After the delta, such as "vs last week"                                                                                                                                                                              |
| `description`      | `React.ReactNode`              |                                                | Under a chart's label                                                                                                                                                                                                |
| `empty`            | `boolean`                      |                                                | Shows the empty state in place of a chart, as it does by itself when `data` has no rows                                                                                                                              |
| `emptyDescription` | `React.ReactNode`              |                                                |                                                                                                                                                                                                                      |
| `emptyTitle`       | `React.ReactNode`              | `"Nothing here yet"`                           |                                                                                                                                                                                                                      |
| `error`            | `{ message: string; } \| null` |                                                | Shows its message in place of the number or the chart                                                                                                                                                                |
| `errorTitle`       | `React.ReactNode`              | `"This didn't load"`                           |                                                                                                                                                                                                                      |
| `format`           | `"number" \| "money"`          | `"number"`                                     | How its values read: a number's own value, and a chart's axis and tooltip                                                                                                                                            |
| `goodWhen`         | `"up" \| "down"`               | `"up"`                                         | Which direction is good news, in the success tone                                                                                                                                                                    |
| `href`             | `string`                       |                                                | Makes a number's card a link and adds one next to a chart's label, such as one from `filtersHref` that opens the list page on the same filters                                                                       |
| `icon`             | `React.ReactNode`              |                                                | Beside the label, such as the icon of what it measures                                                                                                                                                               |
| `label`            | `React.ReactNode`              | required                                       |                                                                                                                                                                                                                      |
| `linkLabel`        | `string`                       | `"View all"`                                   | The chart's link                                                                                                                                                                                                     |
| `loading`          | `boolean`                      |                                                | Shows skeletons in place of the number and its change, or of the chart                                                                                                                                               |
| `onRetry`          | `() => void`                   |                                                | Adds a retry button to the error                                                                                                                                                                                     |
| `otherLabel`       | `string`                       | `"Other"`                                      | Names the slice of a donut or a pie that holds its smallest categories, when it has more than it has colours                                                                                                         |
| `previous`         | `unknown`                      |                                                | The number, or the rows, of the period before, which gives the change, or null while they load                                                                                                                       |
| `retryLabel`       | `string`                       | `"Retry"`                                      |                                                                                                                                                                                                                      |
| `series`           | `ChartSeries[]`                | `` one series, read from each row's `value` `` | The keys that hold the values: one per line or bar, the y of a scatter chart, the y then the size of a bubble chart                                                                                                  |
| `type`             | `ChartType`                    | `"number"`                                     | How it shows, from the chart types: `"number"` is one number with its change, and every chart of `@mantine/charts` a panel around it, named in camel case without "Chart", such as `"bar"`, `"donut"` or `"heatmap"` |
| `withBorder`       | `boolean`                      | `true`                                         |                                                                                                                                                                                                                      |
| `withSparkline`    | `boolean`                      |                                                | Draws a number's rows under it                                                                                                                                                                                       |

<!-- props:end -->

## Styles API

A chart has the `root`, `label` and `icon` selectors, around its `Panel`.

| Selector    | Element                  |
| ----------- | ------------------------ |
| `root`      | The card, or the link    |
| `label`     | What it measures         |
| `value`     | The number               |
| `sparkline` | The rows, drawn under    |
| `delta`     | The change and its label |
