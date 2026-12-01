# AutosaveStatus

<!-- description: Saving…, Saved, or Couldn't save with a retry, for forms that save as you type with useAutosave -->

```tsx
import { AutosaveStatus, useAutosave } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from AutosaveStatus.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type              | Default           | Description                                        |
| ------------- | ----------------- | ----------------- | -------------------------------------------------- |
| `error`       | `React.ReactNode` |                   | Why the save failed, shown after the failed label  |
| `failedLabel` | `React.ReactNode` | `"Couldn't save"` |                                                    |
| `onRetry`     | `() => void`      |                   | Adds a retry button to the failed state            |
| `retryLabel`  | `React.ReactNode` | `"Retry"`         |                                                    |
| `savedLabel`  | `React.ReactNode` | `"Saved"`         |                                                    |
| `savingLabel` | `React.ReactNode` | `"Saving…"`       |                                                    |
| `status`      | `AutosaveState`   | required          | From `useAutosave`, or any save such as a mutation |

<!-- props:end -->
