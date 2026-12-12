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

| Prop               | Type                                           | Default                                                                                   | Description                                                                                                                       |
| ------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `actionLabel`      | `string`                                       | `"Action"`                                                                                |                                                                                                                                   |
| `actionsLabel`     | `string`                                       | `"Actions"`                                                                               | Accessible name of the actions column                                                                                             |
| `actorLabel`       | `string`                                       | `"Actor"`                                                                                 |                                                                                                                                   |
| `changesLabel`     | `string`                                       | `"Changes"`                                                                               | Accessible name of the column that opens a row on its changes                                                                     |
| `dateLabel`        | `string`                                       | `"Date"`                                                                                  |                                                                                                                                   |
| `events`           | `AuditEvent[]`                                 | required                                                                                  | Newest first                                                                                                                      |
| `fields`           | `FieldDefinition[]`                            |                                                                                           | The fields that name the events' `changes` and show their values                                                                  |
| `inlineRowActions` | `number`                                       | `3`                                                                                       | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.            |
| `moreActionsLabel` | `string`                                       | `"More actions"`                                                                          | Accessible name of the button that opens a row's menu                                                                             |
| `noMatchText`      | `string`                                       | `"Nothing matches these filters"`                                                         | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                   |
| `showChangesLabel` | `(count: number, formatted: string) => string` | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` `` | Accessible name of the button that opens a row on its changes                                                                     |
| `sourceLabel`      | `string`                                       | `"Source"`                                                                                |                                                                                                                                   |
| `storageKey`       | `string`                                       |                                                                                           | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them |
| `targetLabel`      | `string`                                       | `"Target"`                                                                                |                                                                                                                                   |

<!-- props:end -->
