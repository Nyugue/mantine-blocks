# DiffView

<!-- description: A table of changed fields, before and after -->

```tsx
import { DiffView } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from DiffView.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop            | Type                | Default       | Description                                                          |
| --------------- | ------------------- | ------------- | -------------------------------------------------------------------- |
| `afterLabel`    | `string`            | `"After"`     |                                                                      |
| `beforeLabel`   | `string`            | `"Before"`    |                                                                      |
| `changes`       | `DiffChange[]`      | required      | Changed objects get a row for each changed key                       |
| `fieldLabel`    | `string`            | `"Field"`     |                                                                      |
| `fields`        | `FieldDefinition[]` |               | The fields that name each change and show its values, by its `field` |
| `showAllLabel`  | `string`            | `"Show all"`  | Opens a long value                                                   |
| `showLessLabel` | `string`            | `"Show less"` |                                                                      |

<!-- props:end -->
