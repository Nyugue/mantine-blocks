# Dashboard

<!-- description: A filter scope with a toolbar, a reset and a shared refresh, which every card and table inside reads -->

```tsx
import { Dashboard, useDashboardRefresh } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## With a table

<!-- demo:table -->

## Props

<!-- props:start -->

<!-- Generated from Dashboard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                           | Default                          | Description                                                                                                         |
| ----------------- | ------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `defaultValue`    | `FilterState`                  |                                  | Where the filters start, and what Reset goes back to                                                                |
| `errorMessage`    | `React.ReactNode`              | `"Couldn't refresh. Try again."` | Shown when a refresh throws something other than an Error                                                           |
| `fields`          | `FieldDefinition[]`            | `the resource's fields`          | The fields its filters can target                                                                                   |
| `onChange`        | `(state: FilterState) => void` |                                  |                                                                                                                     |
| `refreshInterval` | `number`                       |                                  | Refreshes every block that calls `useDashboardRefresh` this often, in milliseconds                                  |
| `refreshLabel`    | `string`                       | `"Refresh"`                      | Tooltip and accessible name of the refresh button                                                                   |
| `resetLabel`      | `string`                       | `"Reset"`                        |                                                                                                                     |
| `resource`        | `string`                       |                                  | The name the resource is registered under, whose fields its filters target and whose records the blocks inside load |
| `updatedLabel`    | `string`                       | `"Updated"`                      | Before the time the blocks last refreshed                                                                           |
| `urlKey`          | `string`                       |                                  | Keeps the filters in the URL under this name, such as `issues` for `?issues=…`                                      |
| `value`           | `FilterState`                  |                                  | Controlled state, in place of the URL                                                                               |

<!-- props:end -->
