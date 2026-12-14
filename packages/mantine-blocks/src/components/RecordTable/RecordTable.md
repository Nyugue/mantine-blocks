# RecordTable

<!-- description: mantine-datatable's DataTable, whose columns show values by field type and whose rows end with action buttons. It passes every other prop through, such as pagination, rowExpansion and selection, and takes defaults from theme.components.RecordTable -->

```tsx
import { RecordTable } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RecordTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                             | Default                           | Description                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------ | ---------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel`     | `string`                                                         | `"Actions"`                       | Accessible name of the actions column                                                                                                                                                                                                                                                                                                                                                 |
| `columns`          | `RecordTableColumn<Row>[]`                                       | required                          | mantine-datatable's columns. A `type` such as "money" or "date" shows values as that field type does, with `options`, `resource`, `currency` and `statusNamespace` as on a field, unless `render` replaces it. `href` links each cell.                                                                                                                                                |
| `errorMessage`     | `React.ReactNode`                                                | `"That didn't work. Try again."`  | Shown when an action throws something other than an Error                                                                                                                                                                                                                                                                                                                             |
| `inlineRowActions` | `number`                                                         | `3`                               | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.                                                                                                                                                                                                                                                                |
| `moreActionsLabel` | `string`                                                         | `"More actions"`                  | Accessible name of the button that opens a row's menu                                                                                                                                                                                                                                                                                                                                 |
| `noMatchText`      | `string`                                                         | `"Nothing matches these filters"` | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                                                                                                                                                                                                                                                                       |
| `rowActions`       | `((record: Row) => (false \| RowAction \| null)[]) \| undefined` |                                   | A row's buttons, each `{ label, icon, tone, run, confirm, fields, href, target, download, fileName, disabledReason }`. `run` may be async, `confirm` asks first with that consequence, and `fields` ask for values, which `run` gets. `download` saves a file, or what a function fetches. Their column shows while a row has one, and stays in view when the table scrolls sideways. |
| `storageKey`       | `string`                                                         |                                   | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them                                                                                                                                                                                                                                                     |

<!-- props:end -->
