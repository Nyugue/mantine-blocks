# ExportDialog

<!-- description: Downloads the selected records, or everything that matches, as a CSV file with the columns the table shows -->

```tsx
import { ExportDialog } from "mantine-blocks/datatable";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ExportDialog.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                                                                                                                                 | Default                                                                           | Description                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `cancelLabel`   | `React.ReactNode`                                                                                                                    | `"Cancel"`                                                                        |                                                                                                                                  |
| `children`      | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                                                   | The trigger, usually a button, which opens the dialog on click                                                                   |
| `columnsLabel`  | `React.ReactNode`                                                                                                                    | `"Columns"`                                                                       | Heads the list of columns in the file                                                                                            |
| `dataTable`     | `{ columns: DataTableColumn<never>[]; storeColumnsKey?: string; }`                                                                   | required                                                                          | From `useFieldColumns`: the file holds the columns the table shows, in its order                                                 |
| `downloadLabel` | `React.ReactNode`                                                                                                                    | `"Download CSV"`                                                                  |                                                                                                                                  |
| `errorMessage`  | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                                                  | Shown when `fetchMatching` throws something other than an Error                                                                  |
| `fetchMatching` | `(matching: FilterState) => unknown[] \| Promise<unknown[]>`                                                                         | required                                                                          | Returns every record that matches, sorted as the table is. The dialog stays open while it runs and shows the error if it throws. |
| `fileName`      | `string`                                                                                                                             | `"export"`                                                                        | Without the `.csv` extension                                                                                                     |
| `matchingLabel` | `(count: number, formatted: string) => ReactNode`                                                                                    | `` (count, formatted) => `All matching (${formatted})` ``                         |                                                                                                                                  |
| `rowsLabel`     | `React.ReactNode`                                                                                                                    | `"Rows"`                                                                          |                                                                                                                                  |
| `selectedLabel` | `(count: number, formatted: string) => ReactNode`                                                                                    | `` (count, formatted) => `Selected (${formatted})` ``                             |                                                                                                                                  |
| `selection`     | `Pick<RecordSelection, "total" \| "count" \| "target">`                                                                              | required                                                                          | From `useRecordSelection`                                                                                                        |
| `title`         | `(count: number, formatted: string) => ReactNode`                                                                                    | `` (count, formatted) => `Export ${formatted} ${count === 1 ? "row" : "rows"}` `` |                                                                                                                                  |

<!-- props:end -->
