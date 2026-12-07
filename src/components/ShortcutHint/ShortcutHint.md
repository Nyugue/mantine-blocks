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

| Prop        | Type                                                                                                                                                                                                                          | Default  | Description                                                                                                                                                                                                                               |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keys`      | `Shortcut \| Shortcut[]`                                                                                                                                                                                                      | required | A combination in Mantine's hotkey format, such as `"mod+K"`, whose keys are pressed together. An array shows several, with `separator` between them: alternatives by default, or a sequence such as `["g", "c"]` with `separator="then"`. |
| `labels`    | `Partial<Record<"end" \| "space" \| "enter" \| "tab" \| "escape" \| "backspace" \| "delete" \| "arrowup" \| "arrowdown" \| "arrowleft" \| "arrowright" \| "home" \| "pageup" \| "pagedown" \| "insert" \| Modifier, string>>` |          | Text for keys without a symbol on the user's platform, `{ ctrl: "Strg" }` for example                                                                                                                                                     |
| `separator` | `React.ReactNode`                                                                                                                                                                                                             | `"or"`   | Shown between the combinations of an array, such as "then" for a sequence                                                                                                                                                                 |
| `size`      | `MantineSize`                                                                                                                                                                                                                 | `"xs"`   |                                                                                                                                                                                                                                           |

<!-- props:end -->

## Styles API

| Selector    | Element                       |
| ----------- | ----------------------------- |
| `root`      | The wrapper                   |
| `key`       | Each key, a Mantine Kbd       |
| `separator` | The text between alternatives |
