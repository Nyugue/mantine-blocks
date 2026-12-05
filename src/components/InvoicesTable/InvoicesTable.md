# InvoicesTable

<!-- description: Invoices with their number, date, amount and status, and a button to download each -->

```tsx
import { InvoicesTable } from "mantine-blocks/datatable";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from InvoicesTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                         | Default                                | Description                                                     |
| ----------------- | ---------------------------- | -------------------------------------- | --------------------------------------------------------------- |
| `amountLabel`     | `string`                     | `"Amount"`                             |                                                                 |
| `dateLabel`       | `string`                     | `"Date"`                               |                                                                 |
| `downloadLabel`   | `(number: string) => string` | `` (number) => `Download ${number}` `` | Names a download button, in its tooltip and to screen readers   |
| `invoices`        | `Invoice[]`                  | required                               |                                                                 |
| `numberLabel`     | `string`                     | `"Invoice"`                            |                                                                 |
| `statusLabel`     | `string`                     | `"Status"`                             |                                                                 |
| `statusLabels`    | `Record<string, string>`     | `the status itself`                    | Shown in the status badges, by status                           |
| `statusNamespace` | `string`                     | `"invoice"`                            | Colours come from `BlocksProvider`'s `statuses` under this name |

<!-- props:end -->
