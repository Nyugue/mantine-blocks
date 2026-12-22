# StepWizard

<!-- description: Mantine's Stepper as a form, with Back, Next and Finish, where each step checks its fields before the next one -->

```tsx
import { StepWizard } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from StepWizard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                       | Default                          | Description                                                                                                                                               |
| ---------------- | -------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `active`         | `number`                   |                                  | Index of the current step, which reaches the number of steps once finished                                                                                |
| `backLabel`      | `string`                   | `"Back"`                         |                                                                                                                                                           |
| `children`       | `React.ReactNode`          | required                         | `StepWizard.Step` elements, each with a `label`, its fields and an `onNext` that returns `false` to keep it, then an optional `StepWizard.Completed`      |
| `defaultActive`  | `number`                   | `0`                              | Uncontrolled index of the active step initial value                                                                                                       |
| `errorMessage`   | `React.ReactNode`          | `"That didn't work. Try again."` | Shown when a step or the finish throws something other than an `Error`                                                                                    |
| `finishLabel`    | `string`                   | `"Finish"`                       |                                                                                                                                                           |
| `nextLabel`      | `string`                   | `"Next"`                         |                                                                                                                                                           |
| `onActiveChange` | `(active: number) => void` |                                  | Called when the active step index changes                                                                                                                 |
| `onFinish`       | `() => unknown`            | required                         | Runs on Finish, after the last step's `onNext`. The flow stays pending while it runs, shows the error if it throws, then moves to `StepWizard.Completed`. |
| `wrap`           | `boolean`                  | `false`                          | Wraps the steps onto more rows, where by default they scroll in one                                                                                       |

<!-- props:end -->
