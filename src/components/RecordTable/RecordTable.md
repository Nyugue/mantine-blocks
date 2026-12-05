# RecordTable

<!-- description: mantine-datatable's table, whose columns show values by field type and whose rows end with action buttons -->

```tsx
import { RecordTable } from "mantine-blocks/datatable";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RecordTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                             | Default                          | Description                                                                                                                                                                                                                |
| ------------------ | ---------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `columns`          | `RecordTableColumn<Row>[]`                                       | required                         | mantine-datatable's columns. A `type` such as "money" or "date" shows values as that field type does, with `options`, `currency` and `statusNamespace` as on a field, unless `render` replaces it. `href` links each cell. |
| `errorMessage`     | `React.ReactNode`                                                | `"That didn't work. Try again."` | Shown when an action throws something other than an Error                                                                                                                                                                  |
| `inlineRowActions` | `number`                                                         | `3`                              | How many of a row's actions fit as buttons. Past it, the last button opens a menu of the rest.                                                                                                                             |
| `moreActionsLabel` | `string`                                                         | `"More actions"`                 | Accessible name of the button that opens the menu of the rest                                                                                                                                                              |
| `rowActions`       | `((record: Row) => (false \| RowAction \| null)[]) \| undefined` |                                  | A row's buttons, each `{ label, icon, tone, run, confirm, href, target, disabledReason }`. `run` may be async, and `confirm` asks first with that consequence. Their column shows while a row has one.                     |

<!-- props:end -->
