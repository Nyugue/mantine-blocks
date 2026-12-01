# ShortcutHint

<!-- description: A keyboard shortcut, with the symbols of the user's platform -->

```tsx
import { ShortcutHint } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ShortcutHint.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop        | Type                                                                                                                                                                                                                          | Default  | Description                                                                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------- |
| `keys`      | `Shortcut \| Shortcut[]`                                                                                                                                                                                                      | required | A combination in Mantine's hotkey format, such as `"mod+K"`, or several alternatives  |
| `labels`    | `Partial<Record<"end" \| "space" \| "enter" \| "tab" \| "escape" \| "backspace" \| "delete" \| "arrowup" \| "arrowdown" \| "arrowleft" \| "arrowright" \| "home" \| "pageup" \| "pagedown" \| "insert" \| Modifier, string>>` |          | Text for keys without a symbol on the user's platform, `{ ctrl: "Strg" }` for example |
| `separator` | `React.ReactNode`                                                                                                                                                                                                             | `"or"`   | Shown between alternatives                                                            |
| `size`      | `MantineSize`                                                                                                                                                                                                                 | `"xs"`   |                                                                                       |

<!-- props:end -->

## Styles API

| Selector    | Element                       |
| ----------- | ----------------------------- |
| `root`      | The wrapper                   |
| `key`       | Each key, a Mantine Kbd       |
| `separator` | The text between alternatives |
