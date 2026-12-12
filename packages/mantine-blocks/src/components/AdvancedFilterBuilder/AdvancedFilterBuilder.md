# AdvancedFilterBuilder

<!-- description: Every condition of the nearest FilterScope as rows, with and/or and groups one level deep -->

```tsx
import { AdvancedFilterBuilder } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from AdvancedFilterBuilder.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type     | Default              | Description                                    |
| ---------------------- | -------- | -------------------- | ---------------------------------------------- |
| `addConditionLabel`    | `string` | `"Add condition"`    |                                                |
| `addGroupLabel`        | `string` | `"Add group"`        |                                                |
| `andLabel`             | `string` | `"and"`              |                                                |
| `conjunctionLabel`     | `string` | `"Match"`            | Accessible name of the and/or menu             |
| `fieldLabel`           | `string` | `"Field"`            | Accessible name of a condition's field menu    |
| `orLabel`              | `string` | `"or"`               |                                                |
| `removeConditionLabel` | `string` | `"Remove condition"` | Accessible name of a condition's remove button |
| `removeGroupLabel`     | `string` | `"Remove group"`     |                                                |
| `whereLabel`           | `string` | `"Where"`            | Before the first condition                     |

<!-- props:end -->

## Styles API

| Selector    | Element                                                 |
| ----------- | ------------------------------------------------------- |
| `root`      | The wrapper                                             |
| `row`       | A condition or a group, after its connector             |
| `connector` | "Where", the and/or menu, or the and/or that repeats it |
| `field`     | A condition's field menu                                |
| `value`     | A condition's filter                                    |
| `remove`    | A condition's remove button                             |
| `group`     | A group's frame                                         |
| `actions`   | The add buttons, and a group's add and remove buttons   |
