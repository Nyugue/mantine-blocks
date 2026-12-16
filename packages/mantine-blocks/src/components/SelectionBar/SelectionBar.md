# SelectionBar

<!-- description: Mantine's ActionBar for the records selected in a table, with a button per bulk action, which offers to select everything that matches -->

```tsx
import { SelectionBar, useRecordSelection } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SelectionBar.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                    | Default                                               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`        | `(false \| BulkAction \| null)[] \| undefined`                                          |                                                       | A button each, `{ label, icon, tone, run, confirm, title, fields, schema, defaultValues, undo, doneMessage, disabledReason, loading }`. `run` may be async: the button, or the confirmation, stays pending until it settles. `confirm` asks first with that consequence, and `fields` ask for values, which `run` gets. `undo` runs at once and offers to undo instead. While records are selected, the command palette lists them under the count. |
| `children`       | `React.ReactNode`                                                                       |                                                       | More bulk actions, after `actions`                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `clearLabel`     | `string`                                                                                | `"Clear selection"`                                   | Accessible name of the close button, which clears the selection                                                                                                                                                                                                                                                                                                                                                                                     |
| `countLabel`     | `(count: number, formatted: string) => string`                                          | `` (count, formatted) => `${formatted} selected` ``   | Says how many are selected                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `errorMessage`   | `React.ReactNode`                                                                       | `"That didn't work. Try again."`                      | Shown when an action throws something other than an Error                                                                                                                                                                                                                                                                                                                                                                                           |
| `selectAllLabel` | `(total: number, formatted: string) => string`                                          | `` (total, formatted) => `Select all ${formatted}` `` | Offers to select the records on every page, once the whole page is selected                                                                                                                                                                                                                                                                                                                                                                         |
| `selection`      | `Pick<RecordSelection, "clear" \| "total" \| "count" \| "canSelectAll" \| "selectAll">` | required                                              | From `useRecordSelection`                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `undoLabel`      | `string`                                                                                | `"Undo"`                                              | The button of the notification that offers to undo an action with `undo`                                                                                                                                                                                                                                                                                                                                                                            |

<!-- props:end -->

## Styles API

| Selector      | Element                              |
| ------------- | ------------------------------------ |
| `root`        | The bar                              |
| `label`       | How many are selected                |
| `divider`     | The line before the bulk actions     |
| `action`      | Each button of `actions`             |
| `closeButton` | The button that clears the selection |
