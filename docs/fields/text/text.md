# Text

<!-- description: Strings: cut when long, matched by a filter, typed in a form -->

A `text` field holds a string.

```tsx
const fields = [{ name: "title", label: "Title", type: "text", filterable: true }];
```

## Display

The text, cut with `TruncatedText` when it's long.

<!-- demo:display -->

## Filter

Filter on a text field: contains, is, or is not.

```tsx
import { TextFilter } from "mantine-blocks";
```

<!-- demo:TextFilter/usage -->

## Input

Mantine's `TextInput`.

<!-- demo:input -->

## Props

### TextFilter

<!-- props:TextFilter:start -->

<!-- Generated from TextFilter.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                           | Default                                                                                                | Description                                                        |
| ---------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `clearLabel`     | `string`                       | `"Clear"`                                                                                              | Accessible name of the clear button                                |
| `field`          | `string`                       | required                                                                                               | The record field it filters, such as "status" or "customer.region" |
| `label`          | `string`                       | required                                                                                               |                                                                    |
| `operatorLabel`  | `string`                       | `"Condition"`                                                                                          | Accessible name of the operator menu                               |
| `operatorLabels` | `Record<TextOperator, string>` | `{ contains: "contains", is: "is", isNot: "is not", isEmpty: "is empty", isNotEmpty: "is not empty" }` |                                                                    |
| `operators`      | `TextOperator[]`               | `["contains", "is", "isNot"]`                                                                          |                                                                    |
| `placeholder`    | `string`                       |                                                                                                        |                                                                    |

<!-- props:TextFilter:end -->
