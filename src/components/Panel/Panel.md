# Panel

<!-- description: Card with a heading and actions, for a form or a table -->

```tsx
import { Panel } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Edge to edge

<!-- demo:table -->

## Props

<!-- props:start -->

<!-- Generated from Panel.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type              | Default              | Description                                                                                    |
| ------------- | ----------------- | -------------------- | ---------------------------------------------------------------------------------------------- |
| `actions`     | `React.ReactNode` |                      | Buttons or menus next to the title                                                             |
| `bodyPadding` | `MantineSpacing`  | `the card's padding` | Inline padding of the body. With `0`, the body runs edge to edge under a line, as for a table. |
| `children`    | `React.ReactNode` |                      | The body, with `Panel.Footer` last                                                             |
| `description` | `React.ReactNode` |                      | Shown under the title                                                                          |
| `title`       | `React.ReactNode` | required             | A level 2 heading                                                                              |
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
