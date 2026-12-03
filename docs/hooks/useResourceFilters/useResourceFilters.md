# useResourceFilters

<!-- description: Turns the nearest filter scope's conditions and search text into Refine's `filters`, searching where the resource's `meta.search` says -->

```tsx
import { useResourceFilters } from "mantine-blocks/refine";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from useResourceFilters.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

| Parameter          | Type     | Default  | Description                                                                                                                                                                                                                                   |
| ------------------ | -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options.resource` | `string` | required | The Refine resource. Its `meta.search` says where search text looks: fields to search with `contains`, or a function from the text to Refine's filters for a backend with its own search. Without it, search looks in the `meta.title` field. |

### Returns

It returns `({ search, where }: FilterState) => CrudFilters`.

<!-- api:end -->
