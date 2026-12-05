# ViewScope

<!-- description: Holds a list's filters, sort, page and page size, which useResourceTable, useFieldColumns and useView read, in React state or in the URL -->

```tsx
import { useView, ViewScope } from "mantine-blocks";
import { UrlViewScope } from "mantine-blocks/nuqs";
```

## Usage

<!-- demo:usage -->

## In the URL

<!-- demo:url -->

## Props

<!-- props:start -->

<!-- Generated from ViewScope.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                         | Default  | Description                                                                                       |
| -------------- | ---------------------------- | -------- | ------------------------------------------------------------------------------------------------- |
| `defaultValue` | `Partial<ViewState>`         |          | The filters, sort and page size it starts with, and goes back to on reset                         |
| `fields`       | `FieldDefinition[]`          | required | The fields its filters and columns can target                                                     |
| `onChange`     | `(state: ViewState) => void` |          |                                                                                                   |
| `value`        | `ViewState`                  |          | Controlled state, such as through `UrlViewScope` from `mantine-blocks/nuqs` to keep it in the URL |

<!-- props:end -->
