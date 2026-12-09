# InvoicesTable

<!-- description: Invoices with their number, date, amount and status, and a button to download each -->

```tsx
import { InvoicesTable } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from InvoicesTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                         | Default                                | Description                                                                                                                       |
| ------------------ | ---------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel`     | `string`                     | `"Actions"`                            | Accessible name of the actions column                                                                                             |
| `amountLabel`      | `string`                     | `"Amount"`                             |                                                                                                                                   |
| `columnsKey`       | `string`                     |                                        | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them |
| `dateLabel`        | `string`                     | `"Date"`                               |                                                                                                                                   |
| `downloadLabel`    | `(number: string) => string` | `` (number) => `Download ${number}` `` | Names a download button, in its tooltip and to screen readers                                                                     |
| `inlineRowActions` | `number`                     | `3`                                    | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.            |
| `invoices`         | `Invoice[]`                  | required                               |                                                                                                                                   |
| `moreActionsLabel` | `string`                     | `"More actions"`                       | Accessible name of the button that opens a row's menu                                                                             |
| `noMatchText`      | `string`                     | `"Nothing matches these filters"`      | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                   |
| `numberLabel`      | `string`                     | `"Invoice"`                            |                                                                                                                                   |
| `statusLabel`      | `string`                     | `"Status"`                             |                                                                                                                                   |
| `statusLabels`     | `Record<string, string>`     | `the status in words`                  | Shown in the status badges, by status                                                                                             |
| `statusNamespace`  | `string`                     | `"invoice"`                            | Colours come from `BlocksProvider`'s `statuses` under this name                                                                   |

<!-- props:end -->
