# RecordDetails

<!-- description: A record's fields as labelled values, each shown as its field type shows it -->

```tsx
import { RecordDetails } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RecordDetails.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop       | Type                            | Default                                    | Description                                                                                                                                                                                     |
| ---------- | ------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children` | `React.ReactNode`               |                                            | Items after the fields, each a `RecordDetails.Item`                                                                                                                                             |
| `fields`   | `(string \| FieldDefinition)[]` |                                            | Each shown as its type shows a value, such as "money" with `MoneyText`. Inside a `ResourcePage`, a name stands for that field of its resource. A field the record has no value for is left out. |
| `record`   | `unknown`                       | `the page's record, inside a ResourcePage` | The record whose `fields` it shows                                                                                                                                                              |

<!-- props:end -->
