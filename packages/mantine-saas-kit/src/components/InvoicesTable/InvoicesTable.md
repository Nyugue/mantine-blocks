# InvoicesTable

<!-- description: Invoices with their number, date, amount and status, and a button to download each -->

```tsx
import { InvoicesTable } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Files behind a login

`onDownload` fetches each file when its button is clicked, in place of each invoice's `href`.

<!-- demo:download -->

## Props

<!-- props:start -->

<!-- Generated from InvoicesTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                                 | Default                                | Description                                                                                                                                                                                                                                          |
| ------------------ | -------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel`     | `string`                                                             | `"Actions"`                            | Accessible name of the actions column                                                                                                                                                                                                                |
| `amountLabel`      | `string`                                                             | `"Amount"`                             |                                                                                                                                                                                                                                                      |
| `cardBreakpoint`   | `false \| MantineBreakpoint`                                         | `"sm"`                                 | Lists the records as cards while the screen is narrower than this breakpoint: the first column heads each card and the others follow as labelled values, with the table's selection, actions, details, expansion and pages. `false` keeps the table. |
| `dateLabel`        | `string`                                                             | `"Date"`                               |                                                                                                                                                                                                                                                      |
| `detailsTitle`     | `(record: Invoice) => ReactNode`                                     | `the first column's value`             | Heads the drawer                                                                                                                                                                                                                                     |
| `downloadLabel`    | `(number: string) => string`                                         | `` (number) => `Download ${number}` `` | Names a download button, in its tooltip and to screen readers                                                                                                                                                                                        |
| `errorMessage`     | `React.ReactNode`                                                    | `"That didn't work. Try again."`       | Shown when an action throws something other than an Error                                                                                                                                                                                            |
| `extraColumns`     | `RecordTableColumn<Invoice>[]`                                       |                                        | Columns after the table's own, as `RecordTable` takes them                                                                                                                                                                                           |
| `groupBy`          | `string`                                                             |                                        | Groups the page's records by this column's values, under a header with their count that folds them: an enum's in the order of its `options`, others in the order they come                                                                           |
| `inlineRowActions` | `number`                                                             | `3`                                    | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.                                                                                                                               |
| `invoices`         | `Invoice[]`                                                          | required                               |                                                                                                                                                                                                                                                      |
| `moreActionsLabel` | `string`                                                             | `"More actions"`                       | Accessible name of the button that opens a row's menu                                                                                                                                                                                                |
| `noMatchText`      | `string`                                                             | `"Nothing matches these filters"`      | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                                                                                                                                      |
| `numberLabel`      | `string`                                                             | `"Invoice"`                            |                                                                                                                                                                                                                                                      |
| `onDownload`       | `(invoice: Invoice) => Blob \| Promise<Blob>`                        |                                        | Fetches an invoice's file, such as a PDF behind a login, for a download button on every invoice in place of `href`. A `File` keeps its name.                                                                                                         |
| `renderCard`       | `(record: Invoice) => ReactNode`                                     |                                        | A card's content, in place of its columns                                                                                                                                                                                                            |
| `renderDetails`    | `(record: Invoice) => ReactNode`                                     |                                        | Opens a record in a `RecordDrawer` with this as its body, from its row or its first column, which becomes a button. The drawer's arrows step through the table's records.                                                                            |
| `rowActions`       | `((record: Invoice) => (false \| RowAction \| null)[]) \| undefined` |                                        | A row's buttons after the table's own, as `RecordTable` takes them                                                                                                                                                                                   |
| `statusLabel`      | `string`                                                             | `"Status"`                             |                                                                                                                                                                                                                                                      |
| `statusLabels`     | `Record<string, string>`                                             | `the status in words`                  | Shown in the status badges, by status                                                                                                                                                                                                                |
| `statusNamespace`  | `string`                                                             | `"invoice"`                            | Colours come from `BlocksProvider`'s `statuses` under this name                                                                                                                                                                                      |
| `storageKey`       | `string`                                                             |                                        | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them                                                                                                                    |
| `undoLabel`        | `string`                                                             | `"Undo"`                               | The button of the notification that offers to undo an action with `undo`                                                                                                                                                                             |

<!-- props:end -->
