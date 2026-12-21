# InlineEdit

<!-- description: A value that turns into its field type's input on click, and saves on Enter, on leaving the field or on picking -->

```tsx
import { InlineEdit } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from InlineEdit.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop        | Type                        | Default                          | Description                                                                                |
| ----------- | --------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------ |
| `children`  | `React.ReactNode`           |                                  | Replaces the display, such as a heading for a title                                        |
| `editLabel` | `(label: string) => string` | `` (label) => `Edit ${label}` `` | Accessible name of the button that opens the input                                         |
| `field`     | `FieldDefinition`           | required                         | Its type picks the display and the input, and its label names them                         |
| `onSave`    | `(value: Value) => unknown` | required                         | Saves a new value, which shows at once. The input opens again with the error if it throws. |
| `value`     | `Value`                     | required                         | The saved value                                                                            |

<!-- props:end -->

## Styles API

| Selector  | Element                                         |
| --------- | ----------------------------------------------- |
| `root`    | The wrapper                                     |
| `display` | The value and the edit button                   |
| `value`   | The value, from the field type or `children`    |
| `trigger` | The edit button, which covers the whole display |
| `editor`  | The input and the save status                   |
