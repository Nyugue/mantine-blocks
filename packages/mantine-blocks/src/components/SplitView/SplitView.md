# SplitView

<!-- description: A list beside the selected item's details, with J and K to move through it. In a narrow container, the details replace the list. -->

```tsx
import { SplitView } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SplitView.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                       | Default                            | Description                                                                                                                                      |
| ---------------- | ---------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `actions`        | `React.ReactNode`                                          |                                    | Buttons or menus at the end of the list's header                                                                                                 |
| `backLabel`      | `string`                                                   | `"Back"`                           | Returns to the list in a narrow container, where the details replace it                                                                          |
| `children`       | `(item: Item) => ReactNode`                                | required                           | The selected item's details                                                                                                                      |
| `defaultValue`   | `SplitViewValue`                                           |                                    |                                                                                                                                                  |
| `emptyDetail`    | `React.ReactNode`                                          |                                    | In place of the details while nothing is selected, centred when it's text. Without it, the list takes the whole width until an item is selected. |
| `emptyList`      | `React.ReactNode`                                          |                                    | In place of the items while there are none                                                                                                       |
| `errorMessage`   | `React.ReactNode`                                          | `"That didn't work. Try again."`   | Shown when `onLoadMore` throws something other than an Error                                                                                     |
| `hasMore`        | `boolean`                                                  |                                    | More items come after these                                                                                                                      |
| `header`         | `React.ReactNode`                                          |                                    | Replaces the list's title and actions, for a toolbar                                                                                             |
| `itemKey`        | `(item: Item) => string \| number`                         | `(item) => item.id`                |                                                                                                                                                  |
| `items`          | `Item[]`                                                   | required                           |                                                                                                                                                  |
| `listWidth`      | `string \| number`                                         | `320`                              |                                                                                                                                                  |
| `loadingLabel`   | `string`                                                   | `"Loading"`                        |                                                                                                                                                  |
| `loadMoreLabel`  | `string`                                                   | `"Load more"`                      |                                                                                                                                                  |
| `nextLabel`      | `string`                                                   | `"Next item"`                      | Describes the J and Down keys in the shortcuts dialog                                                                                            |
| `onChange`       | `(value: SplitViewValue) => void`                          |                                    |                                                                                                                                                  |
| `onLoadMore`     | `() => unknown`                                            |                                    | Loads the next items when the end of the list scrolls into view, or from its button. It may be async, and shows the error if it throws.          |
| `previousLabel`  | `string`                                                   | `"Previous item"`                  | Describes the K and Up keys                                                                                                                      |
| `renderItem`     | `(item: Item, state: { selected: boolean; }) => ReactNode` | required                           | An item in the list, such as a `ListRow`                                                                                                         |
| `shortcutsGroup` | `string`                                                   | `"List"`                           | Heads these shortcuts in the shortcuts dialog                                                                                                    |
| `title`          | `React.ReactNode`                                          |                                    | Heads the list, a level 2 heading                                                                                                                |
| `value`          | `SplitViewValue`                                           |                                    | The key of the selected item, `null` for none                                                                                                    |
| `withBorder`     | `boolean`                                                  | `` true, false inside a `Panel` `` |                                                                                                                                                  |

<!-- props:end -->

## Styles API

| Selector | Element                                  |
| -------- | ---------------------------------------- |
| `root`   | The frame                                |
| `list`   | The list, a scrollable `Panel`           |
| `item`   | An item's button                         |
| `detail` | The details, which scroll                |
| `back`   | The bar with the back button when narrow |
