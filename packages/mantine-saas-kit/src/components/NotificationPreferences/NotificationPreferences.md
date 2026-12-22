# NotificationPreferences

<!-- description: Which notifications a user gets on which channel, as a checkbox per notification and channel, grouped by area, with the ones they can't turn off locked -->

```tsx
import { NotificationPreferences } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from NotificationPreferences.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                               | Default                                        | Description                                                                                                                          |
| ------------------ | -------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `channelLabel`     | `string`                                           | `"Channel"`                                    | Labels the select that shows one channel at a time in a narrow container                                                             |
| `channels`         | `NotificationChannel[]`                            | required                                       | The columns, such as email, in-app and push                                                                                          |
| `checkboxLabel`    | `(channel: string, type: string) => string`        | `` (channel, type) => `${type}, ${channel}` `` | Accessible name of a checkbox                                                                                                        |
| `defaultValue`     | `NotificationPreferencesValue`                     |                                                |                                                                                                                                      |
| `errorMessage`     | `React.ReactNode`                                  | `"That didn't work. Try again."`               | Shown when `onChange` throws something other than an Error                                                                           |
| `onChange`         | `(value: NotificationPreferencesValue) => unknown` |                                                | Saves a change. It may be async: the checkbox shows its new value and stays pending, and goes back and shows the error if it throws. |
| `readOnly`         | `boolean`                                          |                                                |                                                                                                                                      |
| `typeLabel`        | `string`                                           | `"Notification"`                               | Heads the notifications' column                                                                                                      |
| `types`            | `NotificationType[]`                               | required                                       | The rows, grouped by `group` in the order the groups first appear                                                                    |
| `unavailableLabel` | `string`                                           | `"Not available"`                              | Read in place of a channel a notification can't go to                                                                                |
| `value`            | `NotificationPreferencesValue`                     |                                                |                                                                                                                                      |
| `withBorder`       | `boolean`                                          | `` true, false inside a `Panel` ``             | Frames the table                                                                                                                     |

<!-- props:end -->

## Styles API

| Selector      | Element                                |
| ------------- | -------------------------------------- |
| `root`        | The wrapper                            |
| `table`       | The table                              |
| `group`       | The row that heads a group             |
| `label`       | The cell that names a notification     |
| `description` | The text under a notification's name   |
| `error`       | The error of a change that didn't work |
