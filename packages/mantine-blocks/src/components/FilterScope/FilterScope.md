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

| Prop           | Type                           | Default | Description                                                                                                                                                   |
| -------------- | ------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultValue` | `FilterState`                  |         | The filters it starts with. Under a `urlKey`, the URL stays empty while the filters match them.                                                               |
| `fields`       | `FieldDefinition[]`            |         | The fields its filters can target                                                                                                                             |
| `map`          | `FieldMap`                     |         | New names for the fields of the conditions that the scopes around it set, such as `{ period: "createdAt" }` inside a `Dashboard`, where `null` leaves one out |
| `onChange`     | `(state: FilterState) => void` |         |                                                                                                                                                               |
| `urlKey`       | `string`                       |         | Keeps the filters in the URL under this name, such as `issues` for `?issues=…`                                                                                |
| `value`        | `FilterState`                  |         | Controlled state, in place of the URL                                                                                                                         |

<!-- props:end -->
