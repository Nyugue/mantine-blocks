# FieldInput

<!-- description: Any field type's input from one component: its type picks a built-in or a custom input, as SchemaForm does for each of its fields -->

```tsx
import { FieldInput } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from FieldInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                                                         | Default  | Description                                                                                                                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accept`          | `string`                                                                     |          | The files a file input offers, such as "application/pdf"                                                                                                                                                                |
| `aria-label`      | `string`                                                                     |          | Names the input where its label isn't shown, such as in `InlineEdit`                                                                                                                                                    |
| `currency`        | `string`                                                                     |          | The currency of a money field                                                                                                                                                                                           |
| `description`     | `string`                                                                     |          | Under its input in a form, such as what the value is used for                                                                                                                                                           |
| `disabled`        | `boolean`                                                                    |          | A form shows it without letting it change, and `RecordDetails` doesn't edit it in place                                                                                                                                 |
| `error`           | `React.ReactNode`                                                            |          | Shown under the input, as in Mantine's inputs                                                                                                                                                                           |
| `label`           | `React.ReactNode`                                                            |          |                                                                                                                                                                                                                         |
| `max`             | `string \| number \| Date`                                                   |          | The highest number or the latest date its input takes                                                                                                                                                                   |
| `min`             | `string \| number \| Date`                                                   |          | The lowest number or the earliest date its input takes                                                                                                                                                                  |
| `name`            | `string`                                                                     |          | The record's key, or a dot path such as "customer.region"                                                                                                                                                               |
| `onChange`        | `(value: unknown) => void`                                                   | required |                                                                                                                                                                                                                         |
| `options`         | `{ value: string \| number; label: string; color?: string; }[] \| undefined` |          | The choices of an enum or a relation. A number stays a number in its inputs and filters. A `color`, such as `"success"`, shows an enum's value as a status badge in it, unless `BlocksProvider`'s `statuses` colour it. |
| `placeholder`     | `string`                                                                     |          | In its empty input in a form                                                                                                                                                                                            |
| `required`        | `boolean`                                                                    |          | A form refuses to save without a value                                                                                                                                                                                  |
| `resource`        | `string`                                                                     |          | The resource a relation's records come from, for a field type that loads them, such as mantine-admin-kit's                                                                                                              |
| `statusNamespace` | `string`                                                                     |          | Shows an enum's values as status badges, in the colours of `BlocksProvider`'s `statuses` under this name                                                                                                                |
| `type`            | `(string & {}) \| FieldType`                                                 | `"text"` | Which input it is, from the field types: a built-in one such as `"text"`, `"money"`, `"enum"` or `"date"`, or one of `BlocksProvider`'s `fieldTypes`                                                                    |
| `value`           | `unknown`                                                                    | required |                                                                                                                                                                                                                         |

<!-- props:end -->
