# AsyncState

<!-- description: Shows a skeleton, an error, an empty state or the content -->

```tsx
import { AsyncState } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Several queries

Given several queries, it waits for all of them, and a function child gets their data in the same order.

<!-- demo:queries -->

## Props

<!-- props:start -->

<!-- Generated from AsyncState.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                 | Type                                                    | Default                | Description                                                                                                                                                                                         |
| -------------------- | ------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`           | `ReactNode \| ((data: AsyncData<Query>) => ReactNode)`  |                        | The content, once it has loaded, or a function of the loaded data, called once every query has its data                                                                                             |
| `clearFiltersLabel`  | `string`                                                | `"Clear filters"`      |                                                                                                                                                                                                     |
| `empty`              | `boolean`                                               |                        | Shows the empty state in place of the content                                                                                                                                                       |
| `emptyAction`        | `React.ReactNode`                                       |                        | A call to action in the empty state, such as a button that creates the first item                                                                                                                   |
| `emptyDescription`   | `React.ReactNode`                                       |                        |                                                                                                                                                                                                     |
| `emptyTitle`         | `React.ReactNode`                                       | `"Nothing here yet"`   |                                                                                                                                                                                                     |
| `error`              | `{ message: string; } \| null`                          |                        | Shows the error with its message in place of the content, instead of `query`'s                                                                                                                      |
| `errorTitle`         | `React.ReactNode`                                       | `"This didn't load"`   |                                                                                                                                                                                                     |
| `loading`            | `boolean`                                               |                        | Shows the skeleton in place of the content, as well as while `query` is loading                                                                                                                     |
| `noMatchDescription` | `React.ReactNode`                                       | `"Try other filters."` |                                                                                                                                                                                                     |
| `noMatchTitle`       | `React.ReactNode`                                       | `"Nothing matches"`    |                                                                                                                                                                                                     |
| `onClearFilters`     | `() => void`                                            |                        | Turns the empty state into "nothing matches", with a button that calls it                                                                                                                           |
| `onRetry`            | `() => void`                                            |                        | Adds a retry button to the error, instead of `query`'s refetch                                                                                                                                      |
| `query`              | `AsyncQuery<unknown> \| readonly AsyncQuery<unknown>[]` |                        | Shows this query's state, such as a TanStack Query result's, or that of several: the skeleton while any is loading, then the first error with a retry button that refetches the queries that failed |
| `retryLabel`         | `string`                                                | `"Retry"`              |                                                                                                                                                                                                     |
| `skeleton`           | `React.ReactNode`                                       |                        | Replaces the default skeleton                                                                                                                                                                       |

<!-- props:end -->

## Styles API

| Selector   | Element                                                     |
| ---------- | ----------------------------------------------------------- |
| `skeleton` | The default skeleton                                        |
| `error`    | The error's `EmptyState`                                    |
| `empty`    | The empty or nothing-matches `EmptyState`                   |
| `actions`  | The retry button, the clear filters button or `emptyAction` |
| `button`   | The retry and clear filters buttons                         |
