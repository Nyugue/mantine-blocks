# ResourceMultiSelect

<!-- description: An EntityMultiSelect of a resource's records: it lists the first page, searches as you type, and holds the picked records' ids -->

```tsx
import { ResourceMultiSelect } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ResourceMultiSelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                                     | Default                       | Description                                                                                                                                                                                           |
| ------------------- | -------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `comboboxProps`     | `ComboboxProps`                                          |                               |                                                                                                                                                                                                       |
| `createLabel`       | `(query: string) => string`                              | `"Create "{query}""`          |                                                                                                                                                                                                       |
| `defaultValue`      | `RecordId[]`                                             |                               |                                                                                                                                                                                                       |
| `emptyLabel`        | `string`                                                 | `"Type to search"`            | Shown when nothing is typed and there are no recents                                                                                                                                                  |
| `nothingFoundLabel` | `(query: string) => string`                              | `"Nothing matches "{query}""` |                                                                                                                                                                                                       |
| `onBlur`            | `(event: FocusEvent<HTMLInputElement, Element>) => void` |                               |                                                                                                                                                                                                       |
| `onChange`          | `(value: RecordId[]) => void`                            |                               |                                                                                                                                                                                                       |
| `onCreate`          | `(query: string) => void`                                |                               | Adds an option that creates the typed text when nothing matches it exactly                                                                                                                            |
| `onFocus`           | `(event: FocusEvent<HTMLInputElement, Element>) => void` |                               |                                                                                                                                                                                                       |
| `placeholder`       | `string`                                                 |                               |                                                                                                                                                                                                       |
| `recentLabel`       | `string`                                                 | `"Recent"`                    |                                                                                                                                                                                                       |
| `resource`          | `string`                                                 | required                      | The resource to pick records of, by the name it's registered under. Its `title` field names each record, `search` says where typed text looks, and its first page is listed before anything is typed. |
| `searchingLabel`    | `string`                                                 | `"Searching"`                 |                                                                                                                                                                                                       |
| `value`             | `RecordId[]`                                             |                               | The picked records' ids                                                                                                                                                                               |

<!-- props:end -->
