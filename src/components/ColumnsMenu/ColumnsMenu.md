# ColumnsMenu

<!-- description: A button that shows, hides, reorders and resets a DataTable's columns, and keeps the layout in the preferences -->

```tsx
import { ColumnsMenu, useFieldColumns } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ColumnsMenu.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop         | Type                                                          | Default                                                                                  | Description                                                                                  |
| ------------ | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `dataTable`  | `{ columns: DataTableColumn<never>[]; columnsKey?: string; }` | required                                                                                 | From `useFieldColumns`, or a table's `columns` and the `columnsKey` its layout is kept under |
| `label`      | `React.ReactNode`                                             | `"Columns"`                                                                              |                                                                                              |
| `movedLabel` | `(column: string, position: number, count: number) => string` | `` (column, position, count) => `${column} moved to position ${position} of ${count}` `` | Announced after a move                                                                       |
| `moveHint`   | `string`                                                      | `"Drag, or press the up and down arrow keys"`                                            | How to use the drag handles, for screen readers                                              |
| `moveLabel`  | `(column: string) => string`                                  | `` (column) => `Move ${column}` ``                                                       | Accessible name of a column's drag handle                                                    |
| `resetLabel` | `string`                                                      | `"Reset columns"`                                                                        | Shown once the layout differs from the default                                               |

<!-- props:end -->
