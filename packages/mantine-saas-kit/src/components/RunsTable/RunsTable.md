# RunsTable

<!-- description: Job or workflow runs, each with its status, attempts and time, and buttons to retry or cancel -->

```tsx
import { RunsTable } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RunsTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                               | Default                                                       | Description                                                                                                                                                               |
| ------------------- | -------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel`      | `string`                                           | `"Actions"`                                                   | Accessible name of the actions column                                                                                                                                     |
| `attemptLabel`      | `string`                                           | `"Attempt"`                                                   |                                                                                                                                                                           |
| `attemptOfLabel`    | `(attempt: string, maxAttempts: string) => string` | `` (attempt, maxAttempts) => `${attempt} / ${maxAttempts}` `` | A run's attempt out of the most it gets, both formatted                                                                                                                   |
| `cancelConsequence` | `React.ReactNode`                                  | `"It stops where it is and won't be retried."`                |                                                                                                                                                                           |
| `cancelLabel`       | `(name: string) => string`                         | `` (name) => `Cancel ${name}` ``                              |                                                                                                                                                                           |
| `cancelStatuses`    | `string[]`                                         | `["queued", "running"]`                                       |                                                                                                                                                                           |
| `detailsTitle`      | `(record: Run) => ReactNode`                       | `the first column's value`                                    | Heads the drawer                                                                                                                                                          |
| `durationLabel`     | `string`                                           | `"Duration"`                                                  |                                                                                                                                                                           |
| `errorMessage`      | `React.ReactNode`                                  | `"That didn't work. Try again."`                              | Shown when an action throws something other than an Error                                                                                                                 |
| `inlineRowActions`  | `number`                                           | `3`                                                           | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.                                                    |
| `moreActionsLabel`  | `string`                                           | `"More actions"`                                              | Accessible name of the button that opens a row's menu                                                                                                                     |
| `nameLabel`         | `string`                                           | `"Run"`                                                       |                                                                                                                                                                           |
| `noMatchText`       | `string`                                           | `"Nothing matches these filters"`                             | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                                                           |
| `onCancel`          | `(run: Run) => unknown`                            |                                                               | Adds a cancel button, which asks first, to runs whose status is in `cancelStatuses`. It may be async.                                                                     |
| `onRetry`           | `(run: Run) => unknown`                            |                                                               | Adds a retry button to runs whose status is in `retryStatuses`. It may be async.                                                                                          |
| `renderDetails`     | `(record: Run) => ReactNode`                       |                                                               | Opens a record in a `RecordDrawer` with this as its body, from its row or its first column, which becomes a button. The drawer's arrows step through the table's records. |
| `retryLabel`        | `(name: string) => string`                         | `` (name) => `Retry ${name}` ``                               |                                                                                                                                                                           |
| `retryStatuses`     | `string[]`                                         | `["failed"]`                                                  |                                                                                                                                                                           |
| `runningStatuses`   | `string[]`                                         | `["running"]`                                                 | Statuses whose runs count their time up from `startedAt` until they have a `duration`                                                                                     |
| `runs`              | `Run[]`                                            | required                                                      |                                                                                                                                                                           |
| `startedLabel`      | `string`                                           | `"Started"`                                                   |                                                                                                                                                                           |
| `statusLabel`       | `string`                                           | `"Status"`                                                    |                                                                                                                                                                           |
| `statusLabels`      | `Record<string, string>`                           | `the status in words`                                         | Shown in the status badges, by status                                                                                                                                     |
| `statusNamespace`   | `string`                                           | `"run"`                                                       | Colours come from `BlocksProvider`'s `statuses` under this name                                                                                                           |
| `storageKey`        | `string`                                           |                                                               | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them                                         |

<!-- props:end -->
