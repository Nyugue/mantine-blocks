# ResourceSelect

<!-- description: An EntitySelect of a resource's records: it lists the first page, searches as you type, and holds the picked record's id -->

```tsx
import { ResourceSelect } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## useResourceSelect

The hook behind it gives another input the same search, such as an `EntitySelect` of your own.

```tsx
import { useResourceSelect } from "mantine-blocks";
```

<!-- demo:useResourceSelect -->

## Props

<!-- props:start -->

<!-- Generated from ResourceSelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                | Default                       | Description                                                                                                                                                                                            |
| ------------------- | ----------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `clearLabel`        | `string`                            | `"Clear"`                     | Accessible name of the clear button                                                                                                                                                                    |
| `comboboxProps`     | `ComboboxProps`                     |                               |                                                                                                                                                                                                        |
| `createLabel`       | `(query: string) => string`         | `"Create "{query}""`          |                                                                                                                                                                                                        |
| `defaultValue`      | `RecordId \| null`                  |                               |                                                                                                                                                                                                        |
| `emptyLabel`        | `string`                            | `"Type to search"`            | Shown when nothing is typed and there are no recents                                                                                                                                                   |
| `nothingFoundLabel` | `(query: string) => string`         | `"Nothing matches "{query}""` |                                                                                                                                                                                                        |
| `onChange`          | `(value: RecordId \| null) => void` |                               |                                                                                                                                                                                                        |
| `onCreate`          | `(query: string) => void`           |                               | Adds an option that creates the typed text when nothing matches it exactly                                                                                                                             |
| `recentLabel`       | `string`                            | `"Recent"`                    |                                                                                                                                                                                                        |
| `resource`          | `string`                            | required                      | The resource to pick a record of, by the name it's registered under. Its `title` field names each record, `search` says where typed text looks, and its first page is listed before anything is typed. |
| `searchingLabel`    | `string`                            | `"Searching"`                 |                                                                                                                                                                                                        |
| `value`             | `RecordId \| null`                  |                               | The picked record's id                                                                                                                                                                                 |

<!-- props:end -->

## API

<!-- api:useResourceSelect:start -->

<!-- Generated from useResourceSelect.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### useResourceSelect

#### Parameters

| Parameter              | Type                                | Default  | Description                                                                                                                                                                                            |
| ---------------------- | ----------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `options.resource`     | `string`                            | required | The resource to pick a record of, by the name it's registered under. Its `title` field names each record, `search` says where typed text looks, and its first page is listed before anything is typed. |
| `options.value`        | `RecordId \| null`                  |          | The picked record's id                                                                                                                                                                                 |
| `options.defaultValue` | `RecordId \| null`                  |          |                                                                                                                                                                                                        |
| `options.onChange`     | `(value: RecordId \| null) => void` |          |                                                                                                                                                                                                        |

#### Returns

| Field   | Type                                                                                                                                                              | Description                                                     |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `props` | `{ search: (query: string) => Promise<EntityOption[]>; recents: EntityOption[]; value: EntityOption \| null; onChange: (option: EntityOption \| null) => void; }` | `search`, `recents`, `value` and `onChange`, for `EntitySelect` |

<!-- api:useResourceSelect:end -->
