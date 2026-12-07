# AuditLog

<!-- description: Every event across records for whoever investigates: exact times, the actor, the target and the source, with each event's changes under its row. For one record's story, see ActivityTimeline -->

```tsx
import { AuditLog } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from AuditLog.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                           | Default                                                                                   | Description                                                                                    |
| ------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `actionLabel`      | `string`                                       | `"Action"`                                                                                |                                                                                                |
| `actionsLabel`     | `string`                                       | `"Actions"`                                                                               | Accessible name of the actions column                                                          |
| `actorLabel`       | `string`                                       | `"Actor"`                                                                                 |                                                                                                |
| `changesLabel`     | `string`                                       | `"Changes"`                                                                               | Accessible name of the column that opens a row on its changes                                  |
| `dateLabel`        | `string`                                       | `"Date"`                                                                                  |                                                                                                |
| `events`           | `AuditEvent[]`                                 | required                                                                                  | Newest first                                                                                   |
| `inlineRowActions` | `number`                                       | `3`                                                                                       | How many of a row's actions fit as buttons. Past it, the last button opens a menu of the rest. |
| `moreActionsLabel` | `string`                                       | `"More actions"`                                                                          | Accessible name of the button that opens the menu of the rest                                  |
| `noMatchText`      | `string`                                       | `"Nothing matches these filters"`                                                         | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                |
| `showChangesLabel` | `(count: number, formatted: string) => string` | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` `` | Accessible name of the button that opens a row on its changes                                  |
| `sourceLabel`      | `string`                                       | `"Source"`                                                                                |                                                                                                |
| `targetLabel`      | `string`                                       | `"Target"`                                                                                |                                                                                                |

<!-- props:end -->
