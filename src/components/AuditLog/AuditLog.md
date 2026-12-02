# AuditLog

<!-- description: Every event across records for whoever investigates: exact times, the actor, the target and the source, with each event's changes under its row. For one record's story, see ActivityTimeline -->

```tsx
import { AuditLog } from "mantine-blocks/datatable";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from AuditLog.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                           | Default                                                                                   | Description                                                   |
| ------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `actionLabel`      | `string`                                       | `"Action"`                                                                                |                                                               |
| `actorLabel`       | `string`                                       | `"Actor"`                                                                                 |                                                               |
| `dateLabel`        | `string`                                       | `"Date"`                                                                                  |                                                               |
| `events`           | `AuditEvent[]`                                 | required                                                                                  | Newest first                                                  |
| `showChangesLabel` | `(count: number, formatted: string) => string` | `` (count, formatted) => count === 1 ? "Show the change" : `Show ${formatted} changes` `` | Accessible name of the button that opens a row on its changes |
| `sourceLabel`      | `string`                                       | `"Source"`                                                                                |                                                               |
| `targetLabel`      | `string`                                       | `"Target"`                                                                                |                                                               |

<!-- props:end -->
