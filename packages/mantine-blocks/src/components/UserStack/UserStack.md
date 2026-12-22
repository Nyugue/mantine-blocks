# UserStack

<!-- description: Overlapping avatars, with the rest in a +N tooltip -->

```tsx
import { UserStack } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from UserStack.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop        | Type                                           | Default                                             | Description                                                              |
| ----------- | ---------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------ |
| `max`       | `number`                                       | `3`                                                 | Avatars shown before "+N"                                                |
| `moreLabel` | `(count: number, formatted: string) => string` | `` (count, formatted) => `And ${formatted} more` `` | Follows the names in the "+N" tooltip when more are hidden than it lists |
| `size`      | `MantineSize`                                  | `"sm"`                                              |                                                                          |
| `users`     | `UserChipUser[]`                               | required                                            |                                                                          |

<!-- props:end -->

## Styles API

| Selector | Element                     |
| -------- | --------------------------- |
| `group`  | The group of avatars        |
| `avatar` | Each avatar, and the +N one |
