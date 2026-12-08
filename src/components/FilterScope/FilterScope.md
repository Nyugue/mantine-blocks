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

| Prop           | Type                           | Default                 | Description                                                                                                         |
| -------------- | ------------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `defaultValue` | `FilterState`                  |                         | The filters it starts with. Under a `urlKey`, the URL stays empty while the filters match them.                     |
| `fields`       | `FieldDefinition[]`            | `the resource's fields` | The fields its filters can target                                                                                   |
| `onChange`     | `(state: FilterState) => void` |                         |                                                                                                                     |
| `resource`     | `string`                       |                         | The name the resource is registered under, whose fields its filters target and whose records the blocks inside load |
| `urlKey`       | `string`                       |                         | Keeps the filters in the URL under this name, such as `issues` for `?issues=…`                                      |
| `value`        | `FilterState`                  |                         | Controlled state, in place of the URL                                                                               |

<!-- props:end -->
