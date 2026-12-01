# FilterScope

<!-- description: Holds the search and conditions that filters edit and blocks read with useFilters, in React state or in the URL -->

```tsx
import { FilterScope, useFilters } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## In the URL

<!-- demo:url -->

## Props

<!-- props:start -->

<!-- Generated from FilterScope.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                           | Default  | Description                                                                                                                                            |
| -------------- | ------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `defaultValue` | `FilterState`                  |          |                                                                                                                                                        |
| `fields`       | `FieldDefinition[]`            | required | The fields its filters can target                                                                                                                      |
| `map`          | `Record<string, string>`       |          | Translates the conditions of the scopes around it into its own fields, such as `{ period: "paidAt" }`. Conditions on fields it leaves out don't apply. |
| `onChange`     | `(state: FilterState) => void` |          |                                                                                                                                                        |
| `value`        | `FilterState`                  |          | Controlled state, such as `useUrlFilterState()` from `mantine-blocks/nuqs` to keep it in the URL                                                       |

<!-- props:end -->
