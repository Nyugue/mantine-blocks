# ScrollPane

<!-- description: Column with a fixed header and footer, whose content scrolls within the height you give it -->

```tsx
import { ScrollPane } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ScrollPane.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop         | Type              | Default | Description                                   |
| ------------ | ----------------- | ------- | --------------------------------------------- |
| `actions`    | `React.ReactNode` |         | Buttons or menus at the end of the header     |
| `footer`     | `React.ReactNode` |         | Stays under the content, which scrolls        |
| `header`     | `React.ReactNode` |         | Replaces the title and actions, for a toolbar |
| `title`      | `React.ReactNode` |         | A level 2 heading                             |
| `withBorder` | `boolean`         | `true`  |                                               |

<!-- props:end -->

## Styles API

| Selector  | Element                            |
| --------- | ---------------------------------- |
| `root`    | The column                         |
| `header`  | The title and actions, or `header` |
| `title`   | The heading                        |
| `actions` | The actions                        |
| `body`    | The content, which scrolls         |
| `footer`  | The footer                         |
