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

| Prop           | Type                           | Default                 | Description                                                                                                                                            |
| -------------- | ------------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `defaultValue` | `FilterState`                  |                         |                                                                                                                                                        |
| `fields`       | `FieldDefinition[]`            | `the resource's fields` | The fields its filters can target                                                                                                                      |
| `map`          | `Record<string, string>`       |                         | Translates the conditions of the scopes around it into its own fields, such as `{ period: "paidAt" }`. Conditions on fields it leaves out don't apply. |
| `onChange`     | `(state: FilterState) => void` |                         |                                                                                                                                                        |
| `resource`     | `string`                       |                         | The name the resource is registered under, whose fields its filters target and whose records the blocks inside load                                    |
| `value`        | `FilterState`                  |                         | Controlled state, such as `useUrlFilterState()` to keep it in the URL                                                                                  |

<!-- props:end -->
