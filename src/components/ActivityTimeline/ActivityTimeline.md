# ActivityTimeline

<!-- description: One record's story for the people working on it: who did what and how long ago, newest first, with each change behind a button. For an investigation across records, see AuditLog -->

```tsx
import { ActivityTimeline } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Custom items

<!-- demo:renderItem -->

## Props

<!-- props:start -->

<!-- Generated from ActivityTimeline.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                           | Default                                                                                   | Description                                                                                                                             |
| ------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `endLabel`         | `string`                                       |                                                                                           | Shown at the end once nothing more comes                                                                                                |
| `errorMessage`     | `React.ReactNode`                              | `"That didn't work. Try again."`                                                          | Shown when `onLoadMore` throws something other than an Error                                                                            |
| `groupByDay`       | `boolean`                                      |                                                                                           | Groups the items under "Today", "Yesterday" or the date                                                                                 |
| `hasMore`          | `boolean`                                      |                                                                                           | More items come after these                                                                                                             |
| `items`            | `ActivityItem[]`                               | required                                                                                  | Newest first                                                                                                                            |
| `loadingLabel`     | `string`                                       | `"Loading"`                                                                               |                                                                                                                                         |
| `loadMoreLabel`    | `string`                                       | `"Load more"`                                                                             |                                                                                                                                         |
| `onLoadMore`       | `() => unknown`                                |                                                                                           | Loads the next items when the end of the feed scrolls into view, or from its button. It may be async, and shows the error if it throws. |
| `renderItem`       | `(item: ActivityItem) => ReactNode`            |                                                                                           | Draws an item beside its bullet, in place of the actor, the title, the time and the body                                                |
| `showChangesLabel` | `(count: number, formatted: string) => string` | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` `` | Accessible name of the button that shows the changes                                                                                    |

<!-- props:end -->
