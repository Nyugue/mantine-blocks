# ListRow

<!-- description: Two lines of text, a name over a dimmed detail, between an optional leading and trailing section, or beside the switch or short control of a setting -->

```tsx
import { ListRow } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Settings

<!-- demo:setting -->

## Props

<!-- props:start -->

<!-- Generated from ListRow.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type              | Default  | Description                                                                                                                                                                                                                |
| -------------- | ----------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`     | `Control`         |          | One short control at the end, such as a `Switch`, a `Select` or a button, which makes the row a setting: the label names the control unless it has its own `aria-label`, the description describes it, and both lines wrap |
| `description`  | `React.ReactNode` |          | The second line, dimmed. Left out while it's empty.                                                                                                                                                                        |
| `label`        | `React.ReactNode` | required | The first line, cut when it doesn't fit                                                                                                                                                                                    |
| `leftSection`  | `React.ReactNode` |          | Before the lines, such as an avatar or an icon                                                                                                                                                                             |
| `rightSection` | `React.ReactNode` |          | After the lines, such as a badge, an amount or a time                                                                                                                                                                      |

<!-- props:end -->

## Styles API

| Selector      | Element                          |
| ------------- | -------------------------------- |
| `root`        | The row                          |
| `section`     | The leading and trailing section |
| `body`        | The two lines                    |
| `label`       | The first line                   |
| `description` | The second line                  |
