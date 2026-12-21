# SaveBar

<!-- description: Mantine's ActionBar with Discard and Save while a form has unsaved changes, which asks before the page closes or the app navigates away -->

```tsx
import { SaveBar } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SaveBar.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type              | Default                                             | Description                                                                                                                                                                                   |
| -------------- | ----------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dirty`        | `boolean`         | required                                            | Whether the values differ from the saved ones, such as `form.useDirty()`. Closing or reloading the page, or leaving it through the provider's `blockerComponent`, asks first while it's true. |
| `dirtyLabel`   | `string`          | `"Unsaved changes"`                                 |                                                                                                                                                                                               |
| `discardLabel` | `string`          | `"Discard"`                                         |                                                                                                                                                                                               |
| `error`        | `React.ReactNode` |                                                     | Why the last save failed, which keeps the bar open: clear it when a save starts and on discard                                                                                                |
| `leaveLabel`   | `string`          | `"Leave"`                                           |                                                                                                                                                                                               |
| `leaveMessage` | `string`          | `"You have unsaved changes. Leave without saving?"` | The question before leaving with unsaved changes                                                                                                                                              |
| `onDiscard`    | `() => void`      | required                                            | Restores the saved values, such as `form.reset`                                                                                                                                               |
| `saveLabel`    | `string`          | `"Save"`                                            |                                                                                                                                                                                               |
| `saving`       | `boolean`         |                                                     | While the save runs, such as `form.submitting`. Shows Save as loading.                                                                                                                        |
| `stayLabel`    | `string`          | `"Stay"`                                            |                                                                                                                                                                                               |

<!-- props:end -->

## Styles API

| Selector  | Element                           |
| --------- | --------------------------------- |
| `root`    | The bar                           |
| `label`   | The unsaved changes, or the error |
| `divider` | The line before the buttons       |
