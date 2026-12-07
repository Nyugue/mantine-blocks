# RunsTable

<!-- description: Job or workflow runs, each with its status, attempts and time, and buttons to retry or cancel -->

```tsx
import { RunsTable } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RunsTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                               | Default                                        | Description                                                                                           |
| ------------------- | ---------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `allLabel`          | `string`                           | `"All"`                                        | The switch's choice for every run                                                                     |
| `attemptLabel`      | `string`                           | `"Attempt"`                                    |                                                                                                       |
| `cancelConsequence` | `React.ReactNode`                  | `"It stops where it is and won't be retried."` |                                                                                                       |
| `cancelLabel`       | `string`                           | `"Cancel"`                                     |                                                                                                       |
| `cancelStatuses`    | `string[]`                         | `["queued", "running"]`                        |                                                                                                       |
| `defaultStatus`     | `string \| null`                   | `null`                                         |                                                                                                       |
| `durationLabel`     | `string`                           | `"Time"`                                       |                                                                                                       |
| `errorMessage`      | `React.ReactNode`                  | `"That didn't work. Try again."`               | Shown when an action throws something other than an Error                                             |
| `nameLabel`         | `string`                           | `"Run"`                                        |                                                                                                       |
| `onCancel`          | `(run: Run) => unknown`            |                                                | Adds a cancel button, which asks first, to runs whose status is in `cancelStatuses`. It may be async. |
| `onRetry`           | `(run: Run) => unknown`            |                                                | Adds a retry button to runs whose status is in `retryStatuses`. It may be async.                      |
| `onStatusChange`    | `(status: string \| null) => void` |                                                |                                                                                                       |
| `retryLabel`        | `string`                           | `"Retry"`                                      |                                                                                                       |
| `retryStatuses`     | `string[]`                         | `["failed"]`                                   |                                                                                                       |
| `runningStatuses`   | `string[]`                         | `["running"]`                                  | Statuses whose runs count their time up from `startedAt` until they have a `duration`                 |
| `runs`              | `Run[]`                            | required                                       |                                                                                                       |
| `startedLabel`      | `string`                           | `"Started"`                                    |                                                                                                       |
| `status`            | `string \| null`                   |                                                | The status the switch keeps, or `null` for every run                                                  |
| `statuses`          | `string[]`                         |                                                | Shows a switch over the table that keeps the runs of one status                                       |
| `statusLabel`       | `string`                           | `"Status"`                                     |                                                                                                       |
| `statusLabels`      | `Record<string, string>`           | `the status in words`                          | Shown in the status badges, by status                                                                 |
| `statusNamespace`   | `string`                           | `"run"`                                        | Colours come from `BlocksProvider`'s `statuses` under this name                                       |

<!-- props:end -->
