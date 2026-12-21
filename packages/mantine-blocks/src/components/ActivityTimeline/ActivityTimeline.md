# ActivityTimeline

<!-- description: One record's story for the people working on it: who did what and how long ago, newest first, with the changes an item made opening under it. For an investigation across records, see AuditLog -->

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
| `fields`           | `FieldDefinition[]`                            |                                                                                           | The fields that name the items' `changes` and show their values                                                                         |
| `groupByDay`       | `boolean`                                      |                                                                                           | Groups the items under "Today", "Yesterday" or the date                                                                                 |
| `hasMore`          | `boolean`                                      |                                                                                           | More items come after these                                                                                                             |
| `hideChangesLabel` | `(count: number, formatted: string) => string` | `(count) => count === 1 ? "Hide the change" : "Hide the changes"`                         | The button that hides them again                                                                                                        |
| `items`            | `ActivityItem[]`                               | required                                                                                  | Newest first                                                                                                                            |
| `loadingLabel`     | `string`                                       | `"Loading"`                                                                               |                                                                                                                                         |
| `loadMoreLabel`    | `string`                                       | `"Load more"`                                                                             |                                                                                                                                         |
| `onLoadMore`       | `() => unknown`                                |                                                                                           | Loads the next items when the end of the feed scrolls into view, or from its button. It may be async, and shows the error if it throws. |
| `renderItem`       | `(item: ActivityItem) => ReactNode`            |                                                                                           | Draws an item beside its bullet, in place of the actor, the title, the time and the body                                                |
| `showChangesLabel` | `(count: number, formatted: string) => string` | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` `` | The button that shows an item's changes                                                                                                 |

<!-- props:end -->

## Styles API

| Selector  | Element                                         |
| --------- | ----------------------------------------------- |
| `root`    | The feed                                        |
| `list`    | A day's items, or all of them                   |
| `item`    | An item                                         |
| `bullet`  | The bullet                                      |
| `title`   | The line with the actor, the title and the time |
| `actor`   | The actor's name                                |
| `changes` | The button that shows the changes               |
| `body`    | The note under the line                         |
