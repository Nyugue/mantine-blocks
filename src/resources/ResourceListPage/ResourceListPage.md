# ResourceListPage

<!-- description: A resource's list page: a PageHeader titled from the resource over its ResourceTable, with the filters, sort and page in the URL -->

```tsx
import { ResourceListPage } from "mantine-blocks";
```

## Usage

The title is the resource's name in words unless `title` replaces it, children sit before the header's main action, and every other prop goes to the `ResourceTable`.

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ResourceListPage.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                                         | Default                                             | Description                                                                                                                                                         |
| ------------------ | ---------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actions`          | `PageAction[]`                                                               |                                                     | The header's actions, the last one as the main button                                                                                                               |
| `actionsLabel`     | `string`                                                                     | `"Actions"`                                         | Accessible name of the actions column                                                                                                                               |
| `breadcrumbs`      | `PageBreadcrumb[]`                                                           |                                                     | Above the title                                                                                                                                                     |
| `children`         | `React.ReactNode`                                                            |                                                     | Before the header's main action, such as a link to the form that creates a record                                                                                   |
| `columns`          | `FieldColumn<Row>[]`                                                         | required                                            | Names of the scope's fields, `{ field, ...column }` to change one of them, or columns of your own. The `id` column links each record to its resource's `show` page. |
| `columnsKey`       | `string`                                                                     |                                                     | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them                                   |
| `defaultView`      | `Partial<ViewState>`                                                         |                                                     | The filters, sort and page size its own scope starts with                                                                                                           |
| `description`      | `React.ReactNode`                                                            |                                                     | Under the title                                                                                                                                                     |
| `errorMessage`     | `React.ReactNode`                                                            | `"That didn't work. Try again."`                    | Shown when an action throws something other than an Error                                                                                                           |
| `errorTitle`       | `React.ReactNode`                                                            | `"This didn't load"`                                |                                                                                                                                                                     |
| `filterBarProps`   | `FilterBarProps`                                                             |                                                     | Props of that `FilterBar`, such as `searchPlaceholder`. With `columnsKey`, the bar ends with a `ColumnsMenu`.                                                       |
| `inlineRowActions` | `number`                                                                     | `3`                                                 | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.                                              |
| `moreActionsLabel` | `string`                                                                     | `"More actions"`                                    | Accessible name of the button that opens a row's menu                                                                                                               |
| `noMatchText`      | `string`                                                                     | `"Nothing matches these filters"`                   | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                                                     |
| `params`           | `Record<string, unknown>`                                                    |                                                     | Passed to the resource's `data` after its own `params`, such as an option for this list only                                                                        |
| `resource`         | `string`                                                                     | required                                            | The name the resource is registered under. Its fields are the table's columns and filters.                                                                          |
| `retryLabel`       | `string`                                                                     | `"Retry"`                                           |                                                                                                                                                                     |
| `rowActions`       | `string[] \| ((record: Row) => (false \| RowAction \| null)[]) \| undefined` |                                                     | Names of the resource's `actions`, or a function from a record to its buttons, as for `RecordTable`                                                                 |
| `savedViews`       | `string \| ViewsProps`                                                       |                                                     | Tabs of saved views above that `FilterBar`: a key, which keeps them in the preferences, or `SavedViews`' props for views the app's backend keeps                    |
| `selectionActions` | `(controls: ResourceTableControls<Row>) => ReactNode`                        |                                                     | Lets rows be selected, and shows these actions in a `SelectionBar` once some are, such as a `BulkEditor`                                                            |
| `title`            | `React.ReactNode`                                                            | `the resource's name in words, such as "Customers"` |                                                                                                                                                                     |
| `toolbar`          | `ReactNode \| ((controls: ResourceTableControls<Row>) => ReactNode)`         |                                                     | Shown at the end of that `FilterBar`, such as the count or an `ExportDialog`, as nodes or a function of the table's controls                                        |
| `urlKey`           | `string`                                                                     | `the resource's name`                               | Keeps its own scope in the URL under this name                                                                                                                      |
| `withFilterBar`    | `boolean`                                                                    | `true`                                              | `false` leaves the `FilterBar` out above a table that holds its own scope                                                                                           |

<!-- props:end -->
