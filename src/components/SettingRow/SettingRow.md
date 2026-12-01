# SettingRow

<!-- description: A setting's title and description beside the switch or short control that changes it -->

```tsx
import { SettingRow } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SettingRow.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type              | Default  | Description                                                                                                         |
| ------------- | ----------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| `children`    | `Control`         | required | One short control, such as a `Switch`, a `Select` or a button. Its own `aria-label` replaces the title as its name. |
| `description` | `React.ReactNode` |          | Shown under the title, and describes the control                                                                    |
| `title`       | `React.ReactNode` | required | What the setting does, which names the control                                                                      |

<!-- props:end -->

## Styles API

| Selector      | Element                            |
| ------------- | ---------------------------------- |
| `root`        | The row                            |
| `body`        | The title and the description      |
| `title`       | The title, which names the control |
| `description` | The text under the title           |
| `control`     | The control                        |
