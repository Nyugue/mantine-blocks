# useUnsavedChangesGuard

<!-- description: Warns before the page closes or reloads while a form has unsaved changes, and confirms before your app's own navigation -->

```tsx
import { useUnsavedChangesGuard } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from useUnsavedChangesGuard.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

| Parameter | Type      | Default                                             | Description                                                                            |
| --------- | --------- | --------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `dirty`   | `boolean` | required                                            | Whether there are changes to lose: the browser warns before the page closes or reloads |
| `message` | `string`  | `"You have unsaved changes. Leave without saving?"` | The question `confirmLeave` asks                                                       |

### Returns

| Field          | Type            | Description                                                                                                                                        |
| -------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `confirmLeave` | `() => boolean` | Asks before your app leaves the form, such as on a cancel button or in your router's blocker: true when there's nothing to lose or the user agrees |

<!-- api:end -->
