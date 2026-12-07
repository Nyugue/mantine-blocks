# useView

<!-- description: Reads and changes the filters, search, sort and page of the ViewScope around it, for a table or a list of your own -->

```tsx
import { useView } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from viewState.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

It takes no parameters.

### Returns

| Field    | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Description                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `state`  | `ViewState`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | The search, filters, sort, page and page size                                                                   |
| `update` | `(change: Partial<ViewState>) => void`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Changes part of the state, such as `{ pageSize: 50, page: 1 }`                                                  |
| `reset`  | `() => void`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Goes back to the scope's `defaultValue`                                                                         |
| `scope`  | `{ value: { search: string; where: FilterNode \| undefined; }; onChange: (filters: FilterState) => void; }`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `value` and `onChange` for a `FilterScope`                                                                      |
| `table`  | `{ sort: ViewSort \| undefined; page: number; pageSize: number; props: { page: number; onPageChange: (page: number) => void; recordsPerPage: number; recordsPerPageOptions: number[]; onRecordsPerPageChange: (pageSize: number) => void; } \| { sortStatus: { columnAccessor: string; direction: "asc" \| "desc"; }; onSortStatusChange: ({ columnAccessor, direction, }: { columnAccessor: PropertyKey; direction: ViewSort["direction"]; }) => void; page: number; onPageChange: (page: number) => void; recordsPerPage: number; recordsPerPageOptions: number[]; onRecordsPerPageChange: (pageSize: number) => void; }; }` | The sort, page and page size, for a query of your own, and `props` to spread on mantine-datatable's `DataTable` |

<!-- api:end -->
