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

| Prop        | Type                           | Default               | Description                                                                                  |
| ----------- | ------------------------------ | --------------------- | -------------------------------------------------------------------------------------------- |
| `color`     | `MantineColor`                 |                       |                                                                                              |
| `head`      | `number`                       | `8`                   | In middle mode, the characters kept before the cut for every `tail` after it, as many as fit |
| `mode`      | `"end" \| "middle"`            | `"end"`               | Where the text is cut when it doesn't fit. `middle` keeps both ends, for IDs and hashes.     |
| `monospace` | `boolean`                      | `true in middle mode` |                                                                                              |
| `size`      | `MantineSize \| (string & {})` | `"sm"`                |                                                                                              |
| `tail`      | `number`                       | `4`                   | In middle mode, the characters kept after the cut for every `head` before it                 |
| `value`     | `string \| number \| null`     | required              | A dash without one                                                                           |

<!-- props:end -->
