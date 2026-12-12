# FormSection

<!-- description: A titled group of fields, with the title in a column beside them on wide screens -->

```tsx
import { FormSection } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FormSection.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop          | Type              | Default  | Description                                        |
| ------------- | ----------------- | -------- | -------------------------------------------------- |
| `children`    | `React.ReactNode` |          | The fields                                         |
| `description` | `React.ReactNode` |          | Shown under the title                              |
| `title`       | `React.ReactNode` | required | A level 2 heading, which names the group of fields |

<!-- props:end -->

## Styles API

| Selector      | Element                                   |
| ------------- | ----------------------------------------- |
| `root`        | The group, which is the container queried |
| `inner`       | The grid of the header and the fields     |
| `header`      | The title and the description             |
| `title`       | The heading                               |
| `description` | The text under the heading                |
| `body`        | The fields                                |
