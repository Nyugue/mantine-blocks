# EntityMultiSelect

<!-- description: EntitySelect for several records, shown as pills -->

```tsx
import { EntityMultiSelect } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

<!-- Generated from EntityMultiSelect.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                                     | Default                       | Description                                                                |
| ------------------- | -------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------- |
| `comboboxProps`     | `ComboboxProps`                                          |                               |                                                                            |
| `createLabel`       | `(query: string) => ReactNode`                           | `"Create "{query}""`          |                                                                            |
| `defaultValue`      | `EntityOption[]`                                         |                               |                                                                            |
| `emptyLabel`        | `React.ReactNode`                                        | `"Type to search"`            | Shown when nothing is typed and there are no recents                       |
| `nothingFoundLabel` | `(query: string) => ReactNode`                           | `"Nothing matches "{query}""` |                                                                            |
| `onBlur`            | `(event: FocusEvent<HTMLInputElement, Element>) => void` |                               |                                                                            |
| `onChange`          | `(value: EntityOption[]) => void`                        |                               |                                                                            |
| `onCreate`          | `(query: string) => void`                                |                               | Adds an option that creates the typed text when nothing matches it exactly |
| `onFocus`           | `(event: FocusEvent<HTMLInputElement, Element>) => void` |                               |                                                                            |
| `placeholder`       | `string`                                                 |                               |                                                                            |
| `recentLabel`       | `React.ReactNode`                                        | `"Recent"`                    |                                                                            |
| `recents`           | `EntityOption[]`                                         |                               | Listed before anything is typed                                            |
| `search`            | `(query: string) => Promise<EntityOption[]>`             | required                      | Finds entities for the typed text, usually through your API                |
| `searchingLabel`    | `React.ReactNode`                                        | `"Searching"`                 |                                                                            |
| `value`             | `EntityOption[]`                                         |                               |                                                                            |

<!-- props:end -->
