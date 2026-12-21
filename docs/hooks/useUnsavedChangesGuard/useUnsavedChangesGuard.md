# useUnsavedChangesGuard

<!-- description: Warns before the page closes or reloads while a form has unsaved changes, and confirms before your app's own navigation -->

```tsx
import { useUnsavedChangesGuard } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from useUnsavedChangesGuard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

| Parameter            | Type      | Default                      | Description                                                                                                                                    |
| -------------------- | --------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `dirty`              | `boolean` | required                     | Whether there are changes to lose: the browser warns before the page closes or reloads, and the leave modal asks before the app navigates away |
| `message`            | `string`  | `leaveDefaults.leaveMessage` | The question `confirmLeave` and the leave modal ask                                                                                            |
| `options.leaveLabel` | `string`  | `leaveDefaults.leaveLabel`   |                                                                                                                                                |
| `options.stayLabel`  | `string`  | `leaveDefaults.stayLabel`    |                                                                                                                                                |

### Returns

| Field          | Type                  | Description                                                                                                                         |
| -------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `confirmLeave` | `() => boolean`       | Asks before your app leaves the form, such as on a cancel button: true when there's nothing to lose or the user agrees              |
| `leaveModal`   | `JSX.Element \| null` | Render it with the form: while `dirty`, it asks in a modal before the app navigates away, through the provider's `blockerComponent` |

<!-- api:end -->
