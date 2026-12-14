# DevTools

<!-- description: A drawer of the app's tools for staff and developers, such as background jobs and the query cache, opened from a button that counts what's running -->

```tsx
import { DevTools } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from DevTools.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop       | Type               | Default             | Description                                                                       |
| ---------- | ------------------ | ------------------- | --------------------------------------------------------------------------------- |
| `label`    | `string`           | `"Developer tools"` | The drawer's title, the button's accessible name and the command's label          |
| `panels`   | `DevToolsPanel[]`  | required            | The app's tools, each a tab of the drawer                                         |
| `shortcut` | `Shortcut \| null` | `"mod+."`           | Opens and closes the drawer. `null` leaves it to the button and `CommandPalette`. |

<!-- props:end -->

## Styles API

| Selector | Element                                       |
| -------- | --------------------------------------------- |
| `root`   | The button's indicator, which shows the count |
| `button` | The button that opens the drawer              |
| `list`   | The tabs                                      |
| `tab`    | A panel's tab                                 |
| `panel`  | A panel                                       |
