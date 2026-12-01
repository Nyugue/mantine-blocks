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

| Prop              | Type                             | Default                          | Description                                                                                      |
| ----------------- | -------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------ |
| `defaultValue`    | `FilterState`                    |                                  | Where the filters start, and what Reset goes back to                                             |
| `errorMessage`    | `React.ReactNode`                | `"Couldn't refresh. Try again."` | Shown when a refresh throws something other than an Error                                        |
| `fields`          | `FieldDefinition[]`              | required                         | The fields its filters can target                                                                |
| `onChange`        | `(state: FilterState) => void`   |                                  |                                                                                                  |
| `refreshInterval` | `number`                         |                                  | Refreshes every block that calls `useDashboardRefresh` this often, in milliseconds               |
| `refreshLabel`    | `string`                         | `"Refresh"`                      |                                                                                                  |
| `resetLabel`      | `string`                         | `"Reset"`                        |                                                                                                  |
| `updatedLabel`    | `(time: ReactNode) => ReactNode` | `(time) => <>Updated {time}</>`  | When the blocks last refreshed                                                                   |
| `value`           | `FilterState`                    |                                  | Controlled state, such as `useUrlFilterState()` from `mantine-blocks/nuqs` to keep it in the URL |

<!-- props:end -->
