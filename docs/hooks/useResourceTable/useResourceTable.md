# useResourceTable

<!-- description: Loads a page of a Refine resource for a table, filtered and searched through the nearest FilterScope -->

```tsx
import { useResourceTable } from "mantine-blocks/refine";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from useResourceTable.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

| Parameter          | Type                                                          | Default  | Description                                                                                                    |
| ------------------ | ------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------- |
| `options.resource` | `string`                                                      | required | The Refine resource, whose `meta.search` says where the scope's search text looks, as for `useResourceFilters` |
| `options.table`    | `Pick<ViewControls["table"], "page" \| "pageSize" \| "sort">` | required | The page, page size and sort, such as `view.table` from `useUrlViewState`                                      |

### Returns

| Field           | Type                                                          | Description                                                                            |
| --------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `records`       | `Row[]`                                                       | The page's records                                                                     |
| `total`         | `number \| undefined`                                         | How many records match, once loaded                                                    |
| `query`         | `ReturnType<typeof useList<Row, HttpError>>["query"]`         | Refine's query, for its error, `refetch` and states                                    |
| `props`         | `{ records: Row[]; totalRecords: number; fetching: boolean }` | `records`, `totalRecords` and `fetching`, for `DataTable` or `RecordTable`             |
| `filtersOf`     | `(state: FilterState) => CrudFilters`                         | The CrudFilters of a filter state, such as a selection's `matching`, for a bulk update |
| `fetchMatching` | `(matching: FilterState) => Promise<Row[]>`                   | Every record that matches a filter state, in the table's order, for `ExportDialog`     |

<!-- api:end -->
