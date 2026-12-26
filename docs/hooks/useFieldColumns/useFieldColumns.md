# useFieldColumns

<!-- description: Builds a table's columns from the fields of the ViewScope around it: titles, cells and column filters from each field's type, and the page and sort wired to the scope -->

```tsx
import { useFieldColumns } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from useFieldColumns.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

| Parameter            | Type                          | Default  | Description                                                                                                                              |
| -------------------- | ----------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `entries`            | `FieldColumn<NoInfer<Row>>[]` | required | Each a field's name, a field's name with column props of its own such as `{ field: "total", width: 120 }`, or a mantine-datatable column |
| `options.table`      | `ViewControls["table"]`       |          | The page, page size and sort, which the `ViewScope` around gives without it                                                              |
| `options.storageKey` | `string`                      |          | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` changes it                          |

### Returns

| Field                    | Type                         | Description                                                                                                     |
| ------------------------ | ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `storageKey`             | `string`                     | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` changes it |
| `columns`                | `DataTableColumn<Row>[]`     | mantine-datatable's columns, with each field's title, cell, alignment and filter                                |
| `page`                   | `number`                     | The current page, from 1                                                                                        |
| `onPageChange`           | `(page: number) => void`     | Moves to another page                                                                                           |
| `recordsPerPage`         | `number`                     | The page size                                                                                                   |
| `recordsPerPageOptions`  | `number[]`                   | 10, 25, 50 and the scope's page size                                                                            |
| `onRecordsPerPageChange` | `(pageSize: number) => void` | Changes the page size, and goes back to the first page                                                          |

<!-- api:end -->
