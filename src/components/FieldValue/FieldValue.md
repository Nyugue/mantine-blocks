# FieldValue

<!-- description: Any field type's value from one component, shown as a table cell or RecordDetails shows it -->

```tsx
import { FieldValue } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FieldValue.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                  | Default  | Description                                                                                                                                      |
| ----------------- | ------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `currency`        | `string`                              |          | The currency of a money field                                                                                                                    |
| `name`            | `string`                              |          | The record's key, or a dot path such as "customer.region"                                                                                        |
| `options`         | `{ value: string; label: string; }[]` |          | The choices of an enum or a relation                                                                                                             |
| `resource`        | `string`                              |          | The name of the registered resource a relation points to, whose records it then loads, searches and links                                        |
| `statusNamespace` | `string`                              |          | Shows an enum's values as status badges, in the colours of `BlocksProvider`'s `statuses` under this name                                         |
| `type`            | `(string & {}) \| FieldType`          | `"text"` | How the value shows, from the field types: a built-in one such as `"money"`, `"enum"` or `"datetime"`, or one of `BlocksProvider`'s `fieldTypes` |
| `value`           | `unknown`                             | required | As the API gives it. A missing one shows as its type shows it, usually a dash.                                                                   |

<!-- props:end -->
