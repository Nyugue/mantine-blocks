# FilterBar

<!-- description: Search, a chip for each filter in use and a menu to add one, over the nearest FilterScope, with the conditions of the scopes around it as locked chips -->

```tsx
import { FilterBar } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FilterBar.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type              | Default              | Description                                                                                    |
| ---------------------- | ----------------- | -------------------- | ---------------------------------------------------------------------------------------------- |
| `addLabel`             | `string`          | `"Add filter"`       |                                                                                                |
| `addSearchPlaceholder` | `string`          | `"Search fields"`    | Placeholder and accessible name of the search over more than 7 fields to add                   |
| `advancedLabel`        | `string`          | `"Advanced"`         |                                                                                                |
| `children`             | `React.ReactNode` |                      | Shown at the end of the bar, such as the result count or a saved views menu                    |
| `clearAllLabel`        | `string`          | `"Clear filters"`    |                                                                                                |
| `lockedLabel`          | `string`          | `"Locked"`           | Accessible name of the lock on chips that the scopes around it set                             |
| `nothingFoundLabel`    | `string`          | `"No field matches"` | Shown when that search matches no field                                                        |
| `searchPlaceholder`    | `string`          | `"Search"`           | Placeholder and accessible name of the search box                                              |
| `searchShortcut`       | `Shortcut`        |                      | Focuses the search, such as `"/"`. The shortcuts dialog describes it with `searchPlaceholder`. |
| `withAdvanced`         | `boolean`         |                      | Adds a button that opens an AdvancedFilterBuilder over the same conditions                     |

<!-- props:end -->

## Styles API

| Selector   | Element                                    |
| ---------- | ------------------------------------------ |
| `root`     | The bar                                    |
| `search`   | The search box                             |
| `add`      | The add filter button                      |
| `advanced` | The advanced button                        |
| `dropdown` | The popover of the `AdvancedFilterBuilder` |
| `clear`    | The clear filters button                   |
| `section`  | `children`, at the end of the bar          |
