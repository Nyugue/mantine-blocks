# RecordDetails

<!-- description: A record's fields as labelled values, each shown as its field type shows it -->

```tsx
import { RecordDetails } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Sections

`sections` groups the fields under titles that fold, all open at first. A section whose fields are all empty is left out.

<!-- demo:sections -->

## Props

<!-- props:start -->

<!-- Generated from RecordDetails.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                                                  | Default       | Description                                                                                                                                                                                                |
| --------------- | ----------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`      | `React.ReactNode`                                     |               | Items after the fields, or after the sections, each a `RecordDetails.Item`                                                                                                                                 |
| `fields`        | `FieldDefinition[]`                                   |               | Each shown as its type shows a value, such as "money" with `MoneyText`. A field the record has no value for is left out, unless it edits in place.                                                         |
| `onSave`        | `(field: FieldDefinition, value: unknown) => unknown` |               | Edits each value in place with `InlineEdit`, unless its field is `disabled` or its type has no input. It may be async: the new value shows at once, and the input opens again with the error if it throws. |
| `record`        | `unknown`                                             |               | The record whose `fields` it shows                                                                                                                                                                         |
| `sections`      | `RecordDetailsSection[]`                              |               | Groups the fields under titles that fold, all open at first. A section none of whose fields shows is left out, and so is a field in no section.                                                            |
| `showLessLabel` | `string`                                              | `"Show less"` |                                                                                                                                                                                                            |
| `showMoreLabel` | `string`                                              | `"Show more"` | Shows the rest of a long text, which shows its first lines                                                                                                                                                 |

<!-- props:end -->
