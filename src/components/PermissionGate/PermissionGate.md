# PermissionGate

<!-- description: Hides an action the user can never take, or disables it with the reason -->

```tsx
import { PermissionGate } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PermissionGate.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                                                                                              | Default  | Description                                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `allowed`        | `boolean`                                                                                                                                                         | `true`   | Hides the action when false, for actions the user can never take                                                                  |
| `children`       | `ReactElement<{ "aria-describedby"?: string; onClick?: ((event: MouseEvent<Element, MouseEvent>) => void) \| undefined; }, string \| JSXElementConstructor<any>>` | required | The action, usually a button                                                                                                      |
| `disabledReason` | `React.ReactNode`                                                                                                                                                 |          | Disables the action and shows why, in a tooltip and to screen readers                                                             |
| `onClick`        | `(event: MouseEvent<Element, MouseEvent>) => void`                                                                                                                |          | Runs after the action's own `onClick` unless it's disabled, so the gate can sit on the trigger of a block such as `ConfirmAction` |
| `tooltipProps`   | `Omit<TooltipProps, "label" \| "children">`                                                                                                                       |          | Props passed to the Tooltip                                                                                                       |

<!-- props:end -->
