# Dashboard

<!-- description: A filter scope with a toolbar, a reset and a shared refresh, which every card and table inside reads, built whole from a list of metrics or from your own blocks -->

```tsx
import { Dashboard, useDashboardRefresh } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## From metrics

With `metrics`, the dashboard adds the toolbar and a `MetricCard` per metric. Each names a query that gets the dashboard's filters and loads through TanStack Query, and a `type` that says how it shows: a number, as money with `format: "money"`, or any of Mantine's charts, such as `bar`, `line`, `donut`, `funnel`, `gauge` or `heatmap`, drawn from its rows with the metric's `dataKey` and `series`, and `chartProps` for the chart's own props. A number whose query returns rows shows the last one, or their sum with `aggregate: "sum"`, and draws them with `sparkline`. `BlocksProvider`'s `chartTypes` adds types of your own, as `fieldTypes` does for fields. The toolbar shows a filter per filterable field unless `toolbar` replaces it, and the children come under the charts.

<!-- demo:metrics -->

## With a table

<!-- demo:table -->

## Props

<!-- props:start -->

<!-- Generated from Dashboard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                           | Default                          | Description                                                                                                                                                   |
| ----------------- | ------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `chartsProps`     | `SimpleGridProps`              |                                  | Props of the grid of charts, such as `cols`                                                                                                                   |
| `defaultValue`    | `FilterState`                  |                                  | Where the filters start, and what Reset goes back to                                                                                                          |
| `deltaLabel`      | `string`                       | `"vs previous period"`           | After a number's change                                                                                                                                       |
| `errorMessage`    | `React.ReactNode`              | `"Couldn't refresh. Try again."` | Shown when a refresh throws something other than an Error                                                                                                     |
| `fields`          | `FieldDefinition[]`            |                                  | The fields its filters can target                                                                                                                             |
| `map`             | `FieldMap`                     |                                  | New names for the fields of the conditions that the scopes around it set, such as `{ period: "createdAt" }` inside a `Dashboard`, where `null` leaves one out |
| `metrics`         | `DashboardMetric[]`            |                                  | A `MetricCard` each, under a toolbar the dashboard adds: the numbers in a row, then the charts, then the children                                             |
| `onChange`        | `(state: FilterState) => void` |                                  |                                                                                                                                                               |
| `refreshInterval` | `number`                       |                                  | Refreshes every block that calls `useDashboardRefresh` this often, in milliseconds                                                                            |
| `refreshLabel`    | `string`                       | `"Refresh"`                      | Tooltip and accessible name of the refresh button                                                                                                             |
| `resetLabel`      | `string`                       | `"Reset"`                        |                                                                                                                                                               |
| `statsProps`      | `SimpleGridProps`              |                                  | Props of the grid of numbers, such as `cols`                                                                                                                  |
| `toolbar`         | `React.ReactNode`              | `a filter per filterable field`  | The filters of the toolbar that comes with `metrics`                                                                                                          |
| `updatedLabel`    | `string`                       | `"Updated"`                      | Before the time the blocks last refreshed                                                                                                                     |
| `urlKey`          | `string`                       |                                  | Keeps the filters in the URL under this name, such as `issues` for `?issues=…`                                                                                |
| `value`           | `FilterState`                  |                                  | Controlled state, in place of the URL                                                                                                                         |

<!-- props:end -->

## Styles API

| Selector  | Element                                                       |
| --------- | ------------------------------------------------------------- |
| `root`    | The toolbar, the grids and the children                       |
| `toolbar` | `Dashboard.Toolbar`, or the toolbar that comes with `metrics` |
| `stats`   | The grid of numbers                                           |
| `charts`  | The grid of charts                                            |
