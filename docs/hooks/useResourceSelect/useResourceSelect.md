# useResourceSelect

<!-- description: Picks a record of a Refine resource in an EntitySelect: it lists the first page, searches as you type, and names the picked record -->

```tsx
import { useResourceSelect } from "mantine-blocks/refine";
```

## Usage

<!-- demo:usage -->

## API

<!-- api:start -->

<!-- Generated from useResourceSelect.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### Parameters

| Parameter              | Type                               | Default  | Description                                                                                                                                                                          |
| ---------------------- | ---------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `options.resource`     | `string`                           | required | The Refine resource to pick a record of. Its `meta.title` field names each record, `meta.search` says where typed text looks, and its first page is listed before anything is typed. |
| `options.value`        | `BaseKey \| null`                  |          | The picked record's id                                                                                                                                                               |
| `options.defaultValue` | `BaseKey \| null`                  |          |                                                                                                                                                                                      |
| `options.onChange`     | `(value: BaseKey \| null) => void` |          |                                                                                                                                                                                      |

### Returns

| Field   | Type                                                                                                                                                              | Description                                                     |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `props` | `{ search: (query: string) => Promise<EntityOption[]>; recents: EntityOption[]; value: EntityOption \| null; onChange: (option: EntityOption \| null) => void; }` | `search`, `recents`, `value` and `onChange`, for `EntitySelect` |

<!-- api:end -->
