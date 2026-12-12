# Panel

<!-- description: Card with a heading and actions, for a form or a table -->

```tsx
import { Panel } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Edge to edge

<!-- demo:table -->

## Scrollable

With `scrollable` and a height, the body scrolls between a compact header and `Panel.Footer`, which stay in place. `header` replaces the title and the actions with a toolbar.

<!-- demo:scrollable -->

## Props

<!-- props:start -->

<!-- Generated from Panel.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type              | Default              | Description                                                                                    |
| ------------- | ----------------- | -------------------- | ---------------------------------------------------------------------------------------------- |
| `actions`     | `React.ReactNode` |                      | Buttons or menus next to the title                                                             |
| `bodyPadding` | `MantineSpacing`  | `the card's padding` | Inline padding of the body. With `0`, the body runs edge to edge under a line, as for a table. |
| `children`    | `React.ReactNode` |                      | The body, with `Panel.Footer` last                                                             |
| `description` | `React.ReactNode` |                      | Shown under the title                                                                          |
| `header`      | `React.ReactNode` |                      | Replaces the title, the description and the actions, for a toolbar                             |
| `scrollable`  | `boolean`         |                      | With a height, the body scrolls between a compact header and the footer, which stay in place   |
| `title`       | `React.ReactNode` |                      | A level 2 heading                                                                              |
| `withBorder`  | `boolean`         | `true`               |                                                                                                |

<!-- props:end -->

## Styles API

| Selector      | Element                            |
| ------------- | ---------------------------------- |
| `root`        | The card                           |
| `header`      | The title, description and actions |
| `title`       | The heading                        |
| `description` | The text under the title           |
| `actions`     | The actions                        |
| `footer`      | `Panel.Footer`                     |
