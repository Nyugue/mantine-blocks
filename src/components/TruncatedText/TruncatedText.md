# TruncatedText

<!-- description: Text cut to fit, at the end or in the middle, with the full value in a tooltip -->

```tsx
import { TruncatedText } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from TruncatedText.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type                | Default               | Description                                                                              |
| ------------- | ------------------- | --------------------- | ---------------------------------------------------------------------------------------- |
| `color`       | `MantineColor`      |                       |                                                                                          |
| `copiedLabel` | `string`            | `"Copied"`            |                                                                                          |
| `copyable`    | `boolean`           |                       | Adds a copy button                                                                       |
| `copyLabel`   | `string`            | `"Copy"`              |                                                                                          |
| `failedLabel` | `string`            | `"Couldn't copy"`     |                                                                                          |
| `head`        | `number`            | `8`                   | Characters kept before the cut, in middle mode                                           |
| `mode`        | `"end" \| "middle"` | `"end"`               | Where the text is cut when it doesn't fit. `middle` keeps both ends, for IDs and hashes. |
| `monospace`   | `boolean`           | `true in middle mode` |                                                                                          |
| `size`        | `MantineSize`       | `"sm"`                |                                                                                          |
| `tail`        | `number`            | `4`                   | Characters kept after the cut, in middle mode                                            |
| `value`       | `string`            | required              |                                                                                          |

<!-- props:end -->
