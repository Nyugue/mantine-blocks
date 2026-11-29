# EntitySelect

<!-- description: Field that searches your records as you type, with recent picks and an optional create option -->

```tsx
import { EntitySelect } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

<!-- Generated from EntitySelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                         | Default                       | Description                                                                |
| ------------------- | -------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------- |
| `clearLabel`        | `string`                                     | `"Clear"`                     | Accessible name of the clear button                                        |
| `comboboxProps`     | `ComboboxProps`                              |                               |                                                                            |
| `createLabel`       | `(query: string) => ReactNode`               | `"Create "{query}""`          |                                                                            |
| `defaultValue`      | `EntityOption \| null`                       |                               |                                                                            |
| `emptyLabel`        | `React.ReactNode`                            | `"Type to search"`            | Shown when nothing is typed and there are no recents                       |
| `nothingFoundLabel` | `(query: string) => ReactNode`               | `"Nothing matches "{query}""` |                                                                            |
| `onChange`          | `(value: EntityOption \| null) => void`      |                               |                                                                            |
| `onCreate`          | `(query: string) => void`                    |                               | Adds an option that creates the typed text when nothing matches it exactly |
| `recentLabel`       | `React.ReactNode`                            | `"Recent"`                    |                                                                            |
| `recents`           | `EntityOption[]`                             |                               | Listed before anything is typed                                            |
| `search`            | `(query: string) => Promise<EntityOption[]>` | required                      | Finds entities for the typed text, usually through your API                |
| `searchingLabel`    | `React.ReactNode`                            | `"Searching"`                 |                                                                            |
| `value`             | `EntityOption \| null`                       |                               |                                                                            |

<!-- props:end -->
