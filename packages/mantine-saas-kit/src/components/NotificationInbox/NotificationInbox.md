# NotificationInbox

<!-- description: Where an app's notifications land, newest first, to open, mark read or unread, archive, or mark all as read -->

```tsx
import { NotificationInbox } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from NotificationInbox.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                                                          | Default                                   | Description                                                                                                                                                                |
| --------------------- | ------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel`        | `(title: string) => string`                                   | `` (title) => `Actions for ${title}` ``   | Names a notification's menu of actions                                                                                                                                     |
| `allLabel`            | `string`                                                      | `"All"`                                   |                                                                                                                                                                            |
| `archiveLabel`        | `string`                                                      | `"Archive"`                               |                                                                                                                                                                            |
| `defaultFilter`       | `NotificationInboxFilter`                                     | `"all"`                                   |                                                                                                                                                                            |
| `emptyDescription`    | `React.ReactNode`                                             | `"What needs your attention lands here."` |                                                                                                                                                                            |
| `emptyTitle`          | `React.ReactNode`                                             | `"No notifications yet"`                  | Shown while there are no notifications                                                                                                                                     |
| `errorMessage`        | `React.ReactNode`                                             | `"That didn't work. Try again."`          | Shown when a handler throws something other than an Error                                                                                                                  |
| `filter`              | `NotificationInboxFilter`                                     |                                           | Which notifications show                                                                                                                                                   |
| `filterLabel`         | `string`                                                      | `"Show"`                                  | Names the filter for screen readers                                                                                                                                        |
| `hasMore`             | `boolean`                                                     |                                           | More notifications come after these                                                                                                                                        |
| `markAllReadLabel`    | `string`                                                      | `"Mark all as read"`                      |                                                                                                                                                                            |
| `markReadLabel`       | `string`                                                      | `"Mark as read"`                          |                                                                                                                                                                            |
| `markUnreadLabel`     | `string`                                                      | `"Mark as unread"`                        |                                                                                                                                                                            |
| `notifications`       | `InboxNotification[]`                                         | required                                  | Shown newest first                                                                                                                                                         |
| `noUnreadDescription` | `React.ReactNode`                                             |                                           |                                                                                                                                                                            |
| `noUnreadTitle`       | `React.ReactNode`                                             | `"You're all caught up"`                  | Shown under the unread filter while none is unread                                                                                                                         |
| `onArchive`           | `(notification: InboxNotification) => unknown`                |                                           | Adds an action that archives one. It may be async: the row stays pending and shows the error if it throws.                                                                 |
| `onFilterChange`      | `(filter: NotificationInboxFilter) => void`                   |                                           |                                                                                                                                                                            |
| `onLoadMore`          | `() => unknown`                                               |                                           | Loads the next ones when the end of the list scrolls into view, or from its button. It may be async.                                                                       |
| `onMarkAllRead`       | `() => unknown`                                               |                                           | Adds a button that marks every notification read, which may be async                                                                                                       |
| `onNotificationClick` | `(notification: InboxNotification) => void`                   |                                           | Runs when one is opened, by a click or Enter, as its `href` is followed or in its place                                                                                    |
| `onReadChange`        | `(notification: InboxNotification, read: boolean) => unknown` |                                           | Adds an action that marks one read or unread, and opening an unread one marks it read. It may be async: the dot changes at once, and the row shows the error if it throws. |
| `unreadLabel`         | `string`                                                      | `"Unread"`                                | The filter, and the dot of an unread notification to screen readers                                                                                                        |
| `withBorder`          | `boolean`                                                     | `true`                                    | Frames the list                                                                                                                                                            |

<!-- props:end -->

## Styles API

| Selector  | Element                                                |
| --------- | ------------------------------------------------------ |
| `root`    | The wrapper                                            |
| `header`  | The filter and the button that marks all as read       |
| `list`    | The frame around the notifications                     |
| `row`     | Each notification                                      |
| `open`    | The link or button that opens a notification           |
| `dot`     | The unread dot                                         |
| `actions` | The menu that marks a notification read or archives it |
| `error`   | The error of an action that didn't work                |
| `empty`   | What shows while there's nothing, or nothing unread    |
