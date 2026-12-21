# useAutosave

<!-- description: Saves a form as you type: it waits for a pause, saves one change at a time, retries a failed save, and warns before leaving with changes unsaved -->

```tsx
import { useAutosave } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from useAutosave.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

| Parameter              | Type                          | Default                                             | Description                                                                                   |
| ---------------------- | ----------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `save`                 | `(values: Values) => unknown` | required                                            | Saves the values, and may be async: the status waits for it, and shows its error if it throws |
| `options.delay`        | `number`                      | `1000`                                              | How long typing pauses before a save, in milliseconds                                         |
| `options.leaveMessage` | `string`                      | `"You have unsaved changes. Leave without saving?"` | The question before leaving with unsaved changes                                              |
| `options.leaveLabel`   | `string`                      | `"Leave"`                                           |                                                                                               |
| `options.stayLabel`    | `string`                      | `"Stay"`                                            |                                                                                               |

### Returns

| Field        | Type                       | Description                                                                                                                                      |
| ------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `status`     | `AutosaveState`            | `saving` from a change until it's saved, then `saved`, or `failed` when the save throws, for `AutosaveStatus`                                    |
| `error`      | `string \| null`           | The failed save's error message                                                                                                                  |
| `save`       | `(values: Values) => void` | Saves these values after the pause, such as the form's values after each change                                                                  |
| `retry`      | `() => void`               | Saves the failed values again, at once                                                                                                           |
| `flush`      | `() => void`               | Saves the waiting change at once, such as before leaving                                                                                         |
| `leaveModal` | `JSX.Element \| null`      | Render it with the form: while a change isn't saved, it asks in a modal before the app navigates away, through the provider's `blockerComponent` |

<!-- api:end -->
