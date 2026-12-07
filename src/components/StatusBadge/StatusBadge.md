# StatusBadge

<!-- description: A status label in the colour of its tone -->

```tsx
import { StatusBadge } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from StatusBadge.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop        | Type               | Default  | Description                                                                                                    |
| ----------- | ------------------ | -------- | -------------------------------------------------------------------------------------------------------------- |
| `children`  | `React.ReactNode`  |          | The label, such as a translated name, in place of `value`                                                      |
| `namespace` | `string`           | required | Group of statuses in `BlocksProvider`'s `statuses`, such as an entity                                          |
| `value`     | `string \| number` | required | Shown in words when there are no children: "timed_out" reads "Timed out". Neutral when its namespace lacks it. |

<!-- props:end -->
