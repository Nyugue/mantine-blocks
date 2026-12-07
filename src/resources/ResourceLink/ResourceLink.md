# ResourceLink

<!-- description: A record's title as a link to its page, from only its id. Links rendered together load their titles in one request per resource. -->

```tsx
import { ResourceLink } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ResourceLink.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop       | Type       | Default  | Description                                                                                                                                                                |
| ---------- | ---------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`       | `RecordId` | required | A record's id, such as `"cus_42"`. The first registered resource whose `idPattern` matches it gives the title, from its `title` field, and the link, from its `show` page. |
| `resource` | `string`   |          | The record's resource, by the name it's registered under, for ids that no `idPattern` matches or that several match                                                        |

<!-- props:end -->
