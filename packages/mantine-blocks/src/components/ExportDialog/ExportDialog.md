# ExportDialog

<!-- description: Downloads the selected records, or everything that matches, as a CSV file with the columns the table shows -->

```tsx
import { ExportDialog } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ExportDialog.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                                                                                                                                 | Default                                                                           | Description                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `cancelLabel`   | `string`                                                                                                                             | `"Cancel"`                                                                        |                                                                                                                                  |
| `children`      | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                                                   | The trigger, usually a button, which opens the dialog on click                                                                   |
| `closeLabel`    | `string`                                                                                                                             | `"Close"`                                                                         | Accessible name of the close button                                                                                              |
| `columnsLabel`  | `string`                                                                                                                             | `"Columns"`                                                                       | Heads the list of columns in the file                                                                                            |
| `dataTable`     | `{ columns: DataTableColumn<never>[]; storageKey?: string; }`                                                                        | required                                                                          | From `useFieldColumns`: the file holds the columns the table shows, in its order                                                 |
| `downloadLabel` | `string`                                                                                                                             | `"Download CSV"`                                                                  |                                                                                                                                  |
| `errorMessage`  | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                                                  | Shown when `fetchMatching` throws something other than an Error                                                                  |
| `fetchMatching` | `(matching: FilterState) => unknown[] \| Promise<unknown[]>`                                                                         | required                                                                          | Returns every record that matches, sorted as the table is. The dialog stays open while it runs and shows the error if it throws. |
| `fileName`      | `string`                                                                                                                             | `"export"`                                                                        | Without the `.csv` extension                                                                                                     |
| `matchingLabel` | `(count: number, formatted: string) => string`                                                                                       | `` (count, formatted) => `All matching (${formatted})` ``                         |                                                                                                                                  |
| `onClose`       | `() => void`                                                                                                                         |                                                                                   |                                                                                                                                  |
| `onOpen`        | `() => void`                                                                                                                         |                                                                                   | Runs when the trigger asks to open it                                                                                            |
| `opened`        | `boolean`                                                                                                                            |                                                                                   | Opens it from the app's own state, such as a menu item                                                                           |
| `rowsLabel`     | `string`                                                                                                                             | `"Rows"`                                                                          |                                                                                                                                  |
| `selectedLabel` | `(count: number, formatted: string) => string`                                                                                       | `` (count, formatted) => `Selected (${formatted})` ``                             |                                                                                                                                  |
| `selection`     | `Pick<RecordSelection, "target" \| "total" \| "count">`                                                                              | required                                                                          | From `useRecordSelection`                                                                                                        |
| `title`         | `(count: number, formatted: string) => ReactNode`                                                                                    | `` (count, formatted) => `Export ${formatted} ${count === 1 ? "row" : "rows"}` `` |                                                                                                                                  |

<!-- props:end -->

## Styles API

| Selector  | Element                         |
| --------- | ------------------------------- |
| `body`    | The content under the title     |
| `columns` | The columns the file holds      |
| `actions` | The cancel and download buttons |
