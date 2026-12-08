# MetricsDashboard

<!-- description: A whole dashboard from a list of metrics: each names a query and a chart type, shown as a MetricCard inside a Dashboard whose filters the query receives -->

```tsx
import { MetricsDashboard } from "mantine-blocks";
```

## Usage

Each metric names a query that gets the dashboard's filters and loads through TanStack Query, and a `type` that says how it shows: a number, as money with `format: "money"`, or any of Mantine's charts, such as `bar`, `line`, `donut`, `funnel`, `gauge` or `heatmap`, drawn from its rows with the metric's `dataKey` and `series`, and `chartProps` for the chart's own props. A number whose query returns rows shows the last one, or their sum with `aggregate: "sum"`, and draws them with `sparkline`. `BlocksProvider`'s `chartTypes` adds types of your own, as `fieldTypes` does for fields. The toolbar shows a filter per filterable field unless `toolbar` replaces it, and every other prop goes to the `Dashboard`.

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from MetricsDashboard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                           | Default                          | Description                                                                                                         |
| ----------------- | ------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `chartsProps`     | `SimpleGridProps`              |                                  | Props of the grid of charts, such as `cols`                                                                         |
| `children`        | `React.ReactNode`              |                                  | Under the charts, such as a table inside its own `FilterScope`                                                      |
| `defaultValue`    | `FilterState`                  |                                  | Where the filters start, and what Reset goes back to                                                                |
| `deltaLabel`      | `string`                       | `"vs previous period"`           | After a number's change                                                                                             |
| `errorMessage`    | `React.ReactNode`              | `"Couldn't refresh. Try again."` | Shown when a refresh throws something other than an Error                                                           |
| `fields`          | `FieldDefinition[]`            | `the resource's fields`          | The fields its filters can target                                                                                   |
| `metrics`         | `DashboardMetric[]`            | required                         | A card each: the numbers in a row, then the charts                                                                  |
| `onChange`        | `(state: FilterState) => void` |                                  |                                                                                                                     |
| `refreshInterval` | `number`                       |                                  | Refreshes every block that calls `useDashboardRefresh` this often, in milliseconds                                  |
| `refreshLabel`    | `string`                       | `"Refresh"`                      | Tooltip and accessible name of the refresh button                                                                   |
| `resetLabel`      | `string`                       | `"Reset"`                        |                                                                                                                     |
| `resource`        | `string`                       |                                  | The name the resource is registered under, whose fields its filters target and whose records the blocks inside load |
| `statsProps`      | `SimpleGridProps`              |                                  | Props of the grid of numbers, such as `cols`                                                                        |
| `toolbar`         | `React.ReactNode`              | `a filter per filterable field`  | The toolbar's filters                                                                                               |
| `updatedLabel`    | `string`                       | `"Updated"`                      | Before the time the blocks last refreshed                                                                           |
| `urlKey`          | `string`                       |                                  | Keeps the filters in the URL under this name, such as `issues` for `?issues=…`                                      |
| `value`           | `FilterState`                  |                                  | Controlled state, in place of the URL                                                                               |

<!-- props:end -->
