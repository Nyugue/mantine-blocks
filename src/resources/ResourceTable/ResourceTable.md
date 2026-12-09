# ResourceTable

<!-- description: A RecordTable of a resource's records with their filters, sort and pages: its own behind a FilterBar, or those of the ViewScope around it. It shows errors with a retry and reloads after a row action -->

```tsx
import { ResourceTable } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## useResourceTable

The hook behind it loads the page for a table of your own, such as mantine-datatable's `DataTable`, filtered and searched through the nearest `FilterScope`.

```tsx
import { useResourceTable } from "mantine-blocks";
```

<!-- demo:useResourceTable -->

## useResourceList

Loads a resource's records outside a table, such as a record's latest invoices for a timeline.

```tsx
import { useResourceList } from "mantine-blocks";

const { records, total, query } = useResourceList<Invoice>({
	resource: "invoices",
	where: { field: "customerId", operator: "is", value: customer.id },
	sort: { field: "issuedAt", direction: "desc" },
});
```

## Props

<!-- props:start -->

<!-- Generated from ResourceTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                                         | Default                           | Description                                                                                                                                                                                                                     |
| ------------------ | ---------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel`     | `string`                                                                     | `"Actions"`                       | Accessible name of the actions column                                                                                                                                                                                           |
| `columns`          | `FieldColumn<Row>[]`                                                         | required                          | Names of the scope's fields, `{ field, ...column }` to change one of them, or columns of your own. The `id` column links each record to its resource's `show` page.                                                             |
| `columnsKey`       | `string`                                                                     |                                   | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them                                                                                               |
| `defaultView`      | `Partial<ViewState>`                                                         |                                   | The filters, sort and page size its own scope starts with                                                                                                                                                                       |
| `errorMessage`     | `React.ReactNode`                                                            | `"That didn't work. Try again."`  | Shown when an action throws something other than an Error                                                                                                                                                                       |
| `errorTitle`       | `React.ReactNode`                                                            | `"This didn't load"`              |                                                                                                                                                                                                                                 |
| `filterBarProps`   | `FilterBarProps`                                                             |                                   | Props of that `FilterBar`, such as `searchPlaceholder`. With `columnsKey`, the bar ends with a `ColumnsMenu`.                                                                                                                   |
| `inlineRowActions` | `number`                                                                     | `3`                               | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.                                                                                                          |
| `moreActionsLabel` | `string`                                                                     | `"More actions"`                  | Accessible name of the button that opens a row's menu                                                                                                                                                                           |
| `noMatchText`      | `string`                                                                     | `"Nothing matches these filters"` | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                                                                                                                 |
| `params`           | `Record<string, unknown>`                                                    |                                   | Passed to the resource's `data` after its own `params`, such as an option for this list only                                                                                                                                    |
| `resource`         | `string`                                                                     | `the scope's resource`            | The name the resource is registered under. Inside a `ViewScope`, its records match the scope's filters, sort and page. Without one, the table holds a scope of its own over the resource's fields, with a `FilterBar` above it. |
| `retryLabel`       | `string`                                                                     | `"Retry"`                         |                                                                                                                                                                                                                                 |
| `rowActions`       | `string[] \| ((record: Row) => (false \| RowAction \| null)[]) \| undefined` |                                   | Names of the resource's `actions`, or a function from a record to its buttons, as for `RecordTable`                                                                                                                             |
| `savedViews`       | `string \| ViewsProps`                                                       |                                   | Tabs of saved views above that `FilterBar`: a key, which keeps them in the preferences, or `SavedViews`' props for views the app's backend keeps                                                                                |
| `selectionActions` | `(controls: ResourceTableControls<Row>) => ReactNode`                        |                                   | Lets rows be selected, and shows these actions in a `SelectionBar` once some are, such as a `BulkEditor`                                                                                                                        |
| `toolbar`          | `ReactNode \| ((controls: ResourceTableControls<Row>) => ReactNode)`         |                                   | Shown at the end of that `FilterBar`, such as the count or an `ExportDialog`, as nodes or a function of the table's controls                                                                                                    |
| `urlKey`           | `string`                                                                     | `the resource's name`             | Keeps its own scope in the URL under this name                                                                                                                                                                                  |
| `withFilterBar`    | `boolean`                                                                    | `true`                            | `false` leaves the `FilterBar` out above a table that holds its own scope                                                                                                                                                       |

<!-- props:end -->

## API

<!-- api:useResourceTable:start -->

<!-- Generated from useResourceTable.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### useResourceTable

#### Parameters

| Parameter          | Type                                                          | Default                | Description                                                                                       |
| ------------------ | ------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------- |
| `options.resource` | `string`                                                      | `the scope's resource` | The name the resource is registered under. Its `search` says where the scope's search text looks. |
| `options.table`    | `Pick<ViewControls["table"], "page" \| "pageSize" \| "sort">` |                        | The page, page size and sort, which the `ViewScope` around gives without it                       |
| `options.params`   | `Record<string, unknown>`                                     |                        | Passed to the resource's `data` after its own `params`, such as an option for this list only      |

#### Returns

| Field           | Type                                                          | Description                                                                                                     |
| --------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `resource`      | `ResourceDefinition<Row>`                                     | The resource's definition, the scope's when the options name none                                               |
| `records`       | `Row[]`                                                       | The page's records                                                                                              |
| `total`         | `number \| undefined`                                         | How many records match, once loaded                                                                             |
| `query`         | `UseQueryResult<{ records: Row[]; total: number }>`           | The query, for its error, `refetch` and states                                                                  |
| `props`         | `{ records: Row[]; totalRecords: number; fetching: boolean }` | `records`, `totalRecords` and `fetching`, for `DataTable` or `RecordTable`                                      |
| `whereOf`       | `(state: FilterState) => FilterNode \| undefined`             | A filter state as the condition the resource's `data` gets, such as a selection's `matching`, for a bulk update |
| `fetchMatching` | `(matching: FilterState) => Promise<Row[]>`                   | Every record that matches a filter state, in the table's order, for `ExportDialog`                              |

<!-- api:useResourceTable:end -->

<!-- api:useResourceList:start -->

<!-- Generated from useResourceList.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### useResourceList

#### Parameters

| Parameter          | Type                                            | Default  | Description                                                                                                     |
| ------------------ | ----------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `options.resource` | `string`                                        | required | The name the resource is registered under                                                                       |
| `options.enabled`  | `boolean`                                       | `true`   | Set to false to wait, such as for an id that isn't known yet                                                    |
| `options.sort`     | `{ field: string; direction: "asc" \| "desc" }` |          |                                                                                                                 |
| `options.page`     | `number`                                        |          | Without a page, every matching record, such as for an export                                                    |
| `options.pageSize` | `number`                                        |          |                                                                                                                 |
| `options.where`    | `FilterNode`                                    |          | The scope's conditions and search text as one tree, in the resource's field names, with relative dates resolved |
| `options.params`   | `Record<string, unknown>`                       |          | The resource's `params`, then those of the block that asks                                                      |

#### Returns

| Field     | Type                                                        | Description |
| --------- | ----------------------------------------------------------- | ----------- |
| `records` | `Row[]`                                                     |             |
| `total`   | `number \| undefined`                                       |             |
| `query`   | `UseQueryResult<{ records: Row[]; total: number; }, Error>` |             |

<!-- api:useResourceList:end -->
