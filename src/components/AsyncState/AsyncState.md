# AsyncState

<!-- description: Shows a skeleton, an error, an empty state or the content -->

```tsx
import { AsyncState } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from AsyncState.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                 | Type                           | Default                | Description                                                                       |
| -------------------- | ------------------------------ | ---------------------- | --------------------------------------------------------------------------------- |
| `children`           | `React.ReactNode`              |                        | The content, once it has loaded                                                   |
| `clearFiltersLabel`  | `React.ReactNode`              | `"Clear filters"`      |                                                                                   |
| `empty`              | `boolean`                      |                        | Shows the empty state in place of the content                                     |
| `emptyAction`        | `React.ReactNode`              |                        | A call to action in the empty state, such as a button that creates the first item |
| `emptyDescription`   | `React.ReactNode`              |                        |                                                                                   |
| `emptyTitle`         | `React.ReactNode`              | `"Nothing here yet"`   |                                                                                   |
| `error`              | `{ message: string; } \| null` |                        | Shows the error with its message in place of the content                          |
| `errorTitle`         | `React.ReactNode`              | `"This didn't load"`   |                                                                                   |
| `loading`            | `boolean`                      |                        | Shows the skeleton in place of the content                                        |
| `noMatchDescription` | `React.ReactNode`              | `"Try other filters."` |                                                                                   |
| `noMatchTitle`       | `React.ReactNode`              | `"Nothing matches"`    |                                                                                   |
| `onClearFilters`     | `() => void`                   |                        | Turns the empty state into "nothing matches", with a button that calls it         |
| `onRetry`            | `() => void`                   |                        | Adds a retry button to the error                                                  |
| `retryLabel`         | `React.ReactNode`              | `"Retry"`              |                                                                                   |
| `skeleton`           | `React.ReactNode`              |                        | Replaces the default skeleton                                                     |

<!-- props:end -->
