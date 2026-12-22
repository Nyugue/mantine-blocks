# Relation

<!-- description: Another record's id: shown by its name, searched in filters and forms -->

A `relation` field holds another record's id. Its `options` list the records.

```tsx
const fields = [{ name: "assigneeId", label: "Assignee", type: "relation", options: members, filterable: true }];
```

## Display

The record's label, from its `options`.

<!-- demo:display -->

## Filter

Filter on related records, such as an assignee, picked by search.

```tsx
import { RelationFilter } from "mantine-blocks";
```

<!-- demo:RelationFilter/usage -->

## Input

Forms pick the record with `EntitySelect`, searching its `options`.

### EntitySelect

Field that searches your records as you type, with recent picks and an optional create option.

```tsx
import { EntitySelect } from "mantine-blocks";
```

<!-- demo:EntitySelect/usage -->

#### With @mantine/form

<!-- demo:EntitySelect/withForm -->

### EntityMultiSelect

EntitySelect for several records, shown as pills.

```tsx
import { EntityMultiSelect } from "mantine-blocks";
```

<!-- demo:EntityMultiSelect/usage -->

#### With @mantine/form

<!-- demo:EntityMultiSelect/withForm -->

## Props

### RelationFilter

<!-- props:RelationFilter:start -->

<!-- Generated from RelationFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                         | Default                                                                                  | Description                                                                   |
| ---------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `clearLabel`     | `string`                                     | `"Clear"`                                                                                | Accessible name of the clear button                                           |
| `field`          | `string`                                     | required                                                                                 | The record field it filters, such as "status" or "customer.region"            |
| `label`          | `string`                                     | required                                                                                 |                                                                               |
| `operatorLabel`  | `string`                                     | `"Condition"`                                                                            | Accessible name of the operator menu                                          |
| `operatorLabels` | `Record<RelationOperator, string>`           | `{ isAnyOf: "is", isNoneOf: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                               |
| `operators`      | `RelationOperator[]`                         | `["isAnyOf", "isNoneOf"]`                                                                |                                                                               |
| `options`        | `EntityOption[]`                             |                                                                                          | Records listed before anything is typed, such as the team's members           |
| `placeholder`    | `string`                                     |                                                                                          |                                                                               |
| `search`         | `(query: string) => Promise<EntityOption[]>` |                                                                                          | Finds records for the typed text. Without it, `options` are searched by name. |

<!-- props:RelationFilter:end -->

### EntitySelect

<!-- props:EntitySelect:start -->

<!-- Generated from EntitySelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                         | Default                       | Description                                                                    |
| ------------------- | -------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------ |
| `clearLabel`        | `string`                                     | `"Clear"`                     | Accessible name of the clear button                                            |
| `comboboxProps`     | `ComboboxProps`                              |                               |                                                                                |
| `createLabel`       | `(query: string) => string`                  | `"Create "{query}""`          |                                                                                |
| `defaultValue`      | `EntityOption \| null`                       |                               |                                                                                |
| `emptyLabel`        | `string`                                     | `"Type to search"`            | Shown when nothing is typed and there are no recents                           |
| `limit`             | `number`                                     | `50`                          | The most options listed at a time, so a search that finds hundreds stays quick |
| `nothingFoundLabel` | `(query: string) => string`                  | `"Nothing matches "{query}""` |                                                                                |
| `onChange`          | `(value: EntityOption \| null) => void`      |                               |                                                                                |
| `onCreate`          | `(query: string) => void`                    |                               | Adds an option that creates the typed text when nothing matches it exactly     |
| `recentLabel`       | `string`                                     | `"Recent"`                    |                                                                                |
| `recents`           | `EntityOption[]`                             |                               | Listed before anything is typed                                                |
| `search`            | `(query: string) => Promise<EntityOption[]>` | required                      | Finds entities for the typed text, usually through your API                    |
| `searchingLabel`    | `string`                                     | `"Searching"`                 |                                                                                |
| `value`             | `EntityOption \| null`                       |                               |                                                                                |

<!-- props:EntitySelect:end -->

### EntityMultiSelect

<!-- props:EntityMultiSelect:start -->

<!-- Generated from EntityMultiSelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                 | Type                                                     | Default                       | Description                                                                    |
| -------------------- | -------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------ |
| `comboboxProps`      | `ComboboxProps`                                          |                               |                                                                                |
| `createLabel`        | `(query: string) => string`                              | `"Create "{query}""`          |                                                                                |
| `defaultValue`       | `EntityOption[]`                                         |                               |                                                                                |
| `emptyLabel`         | `string`                                                 | `"Type to search"`            | Shown when nothing is typed and there are no recents                           |
| `limit`              | `number`                                                 | `50`                          | The most options listed at a time, so a search that finds hundreds stays quick |
| `maxDisplayedValues` | `number`                                                 | `3`                           | The values shown as pills, the rest collapsed into "+N"                        |
| `nothingFoundLabel`  | `(query: string) => string`                              | `"Nothing matches "{query}""` |                                                                                |
| `onBlur`             | `(event: FocusEvent<HTMLInputElement, Element>) => void` |                               |                                                                                |
| `onChange`           | `(value: EntityOption[]) => void`                        |                               |                                                                                |
| `onCreate`           | `(query: string) => void`                                |                               | Adds an option that creates the typed text when nothing matches it exactly     |
| `onFocus`            | `(event: FocusEvent<HTMLInputElement, Element>) => void` |                               |                                                                                |
| `placeholder`        | `string`                                                 |                               |                                                                                |
| `recentLabel`        | `string`                                                 | `"Recent"`                    |                                                                                |
| `recents`            | `EntityOption[]`                                         |                               | Listed before anything is typed                                                |
| `search`             | `(query: string) => Promise<EntityOption[]>`             | required                      | Finds entities for the typed text, usually through your API                    |
| `searchingLabel`     | `string`                                                 | `"Searching"`                 |                                                                                |
| `value`              | `EntityOption[]`                                         |                               |                                                                                |

<!-- props:EntityMultiSelect:end -->
