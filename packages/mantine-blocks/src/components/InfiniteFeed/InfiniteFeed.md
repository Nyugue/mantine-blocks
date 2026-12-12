# InfiniteFeed

<!-- description: A list that loads more as its end scrolls into view, grouped by day if you like -->

```tsx
import { InfiniteFeed } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from InfiniteFeed.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                               | Default                          | Description                                                                                                                             |
| --------------- | ---------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `dayOf`         | `(item: Item) => DateLike`         |                                  | Groups the items by day, under "Today", "Yesterday" or the date                                                                         |
| `emptyLabel`    | `React.ReactNode`                  |                                  | Shown in place of the feed while it has no items and nothing more comes                                                                 |
| `endLabel`      | `string`                           |                                  | Shown at the end once nothing more comes                                                                                                |
| `errorMessage`  | `React.ReactNode`                  | `"That didn't work. Try again."` | Shown when `onLoadMore` throws something other than an Error                                                                            |
| `hasMore`       | `boolean`                          |                                  | More items come after these                                                                                                             |
| `itemKey`       | `(item: Item) => string \| number` | `(item) => item.id`              |                                                                                                                                         |
| `items`         | `Item[]`                           | required                         |                                                                                                                                         |
| `loadingLabel`  | `string`                           | `"Loading"`                      |                                                                                                                                         |
| `loadMoreLabel` | `string`                           | `"Load more"`                    |                                                                                                                                         |
| `onLoadMore`    | `() => unknown`                    |                                  | Loads the next items when the end of the feed scrolls into view, or from its button. It may be async, and shows the error if it throws. |
| `renderGroup`   | `(items: Item[]) => ReactNode`     |                                  | Shows a day's items at once, such as in a Timeline, instead of one by one                                                               |
| `renderItem`    | `(item: Item) => ReactNode`        |                                  | Shows one item                                                                                                                          |

<!-- props:end -->

## Styles API

| Selector | Element                                           |
| -------- | ------------------------------------------------- |
| `root`   | The feed                                          |
| `group`  | A day's label and items                           |
| `label`  | The day, over its items                           |
| `list`   | A day's items, without `renderGroup`              |
| `item`   | An item                                           |
| `footer` | The loader, the button, or the empty or end label |
