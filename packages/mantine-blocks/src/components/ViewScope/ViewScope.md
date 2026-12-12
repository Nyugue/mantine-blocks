# ViewScope

<!-- description: Holds a list's filters, sort, page and page size, which useFieldColumns and useView read, in React state or in the URL -->

```tsx
import { useView, ViewScope } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## In the URL

With a `urlKey`, the view lives in the URL, through [nuqs's adapter for your router](https://nuqs.dev/docs/adapters): `orders` gives `?orders.sort=-placedAt&orders.page=2`. A scope with a `resource` uses the resource's name as its key, and a controlled `value` takes the place of the URL.

<!-- demo:url -->

## Props

<!-- props:start -->

<!-- Generated from ViewScope.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                         | Default | Description                                                                                                                                                   |
| -------------- | ---------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultValue` | `Partial<ViewState>`         |         | The filters, sort and page size it starts with, and goes back to on reset                                                                                     |
| `fields`       | `FieldDefinition[]`          |         | The fields its filters can target                                                                                                                             |
| `map`          | `FieldMap`                   |         | New names for the fields of the conditions that the scopes around it set, such as `{ period: "createdAt" }` inside a `Dashboard`, where `null` leaves one out |
| `onChange`     | `(state: ViewState) => void` |         |                                                                                                                                                               |
| `urlKey`       | `string`                     |         | Keeps the view in the URL under this name, such as `issues` for `?issues.sort=-createdAt`                                                                     |
| `value`        | `ViewState`                  |         | Controlled state, in place of the URL                                                                                                                         |

<!-- props:end -->
