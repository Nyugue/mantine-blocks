# DurationInput

<!-- description: Duration field in minutes, typed in the unit the user picks -->

```tsx
import { DurationInput } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## With @mantine/form

<!-- demo:withForm -->

## Props

<!-- props:start -->

<!-- Generated from DurationInput.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                              | Default                     | Description                                                                                                          |
| -------------- | --------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `defaultValue` | `number \| null`                  |                             |                                                                                                                      |
| `locale`       | `string`                          |                             | Names the units in this language. Replaces the provider's locale.                                                    |
| `onChange`     | `(value: number \| null) => void` |                             |                                                                                                                      |
| `unitLabel`    | `string`                          | `"Unit"`                    | Accessible name of the unit menu                                                                                     |
| `units`        | `DurationUnit[]`                  | `["minute", "hour", "day"]` | Units in the menu. The field starts in the largest one that divides the value, and picking another keeps the number. |
| `value`        | `number \| null`                  |                             | In minutes, as in `formatDuration`                                                                                   |

<!-- props:end -->
