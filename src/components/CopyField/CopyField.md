# CopyField

<!-- description: A read-only field with a copy button, for keys and URLs -->

```tsx
import { CopyField } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CopyField.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type                      | Default           | Description                                                         |
| ------------- | ------------------------- | ----------------- | ------------------------------------------------------------------- |
| `copiedLabel` | `string`                  | `"Copied"`        | Accessible name, tooltip and screen reader announcement once copied |
| `copyLabel`   | `string`                  | `"Copy"`          | Accessible name and tooltip of the button                           |
| `failedLabel` | `string`                  | `"Couldn't copy"` | Shown when the browser refuses to copy                              |
| `monospace`   | `boolean`                 | `true`            |                                                                     |
| `onCopy`      | `(value: string) => void` |                   | Called when the copy button is clicked                              |
| `timeout`     | `number`                  | `2000`            | How long the copied state lasts, in milliseconds                    |
| `value`       | `string`                  | required          |                                                                     |

<!-- props:end -->
