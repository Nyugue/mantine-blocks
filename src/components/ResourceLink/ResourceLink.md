# ResourceLink

<!-- description: A record's title as a link to its page, from only its id. Links rendered together load their titles in one request per resource. -->

```tsx
import { ResourceLink } from "mantine-blocks/refine";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ResourceLink.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop       | Type     | Default  | Description                                                                                                                                                        |
| ---------- | -------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`       | `string` | required | A record's id, such as `"cus_42"`. The resource whose `meta.idPrefix` starts it gives the title, from its `meta.title` field, and the link, from its `show` route. |
| `resource` | `string` |          | The resource of `id`, for ids that no `meta.idPrefix` starts                                                                                                       |

<!-- props:end -->
