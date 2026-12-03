# PermissionGate

<!-- description: The PermissionGate of mantine-blocks, checked with Refine's access control: it hides an action until the check answers, disables it with the reason access control gives, and hides it when there's none -->

```tsx
import { PermissionGate } from "mantine-blocks/refine";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PermissionGate.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                                                                                              | Default  | Description                                                                                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action`         | `string`                                                                                                                                                          |          | The action to check with access control, such as `"delete"`. Hidden while the check loads, disabled with access control's reason when it refuses with one, and hidden when it refuses without one. |
| `allowed`        | `boolean`                                                                                                                                                         | `true`   | Hides the action when false, for actions the user can never take                                                                                                                                   |
| `children`       | `ReactElement<{ "aria-describedby"?: string; onClick?: ((event: MouseEvent<Element, MouseEvent>) => void) \| undefined; }, string \| JSXElementConstructor<any>>` | required | The action, usually a button                                                                                                                                                                       |
| `disabledReason` | `React.ReactNode`                                                                                                                                                 |          | Disables the action and shows why, in a tooltip and to screen readers                                                                                                                              |
| `onClick`        | `(event: MouseEvent<Element, MouseEvent>) => void`                                                                                                                |          | Runs after the action's own `onClick` unless it's disabled, so the gate can sit on the trigger of a block such as `ConfirmAction`                                                                  |
| `params`         | `{ [key: string]: any; resource?: (IResourceItem & { children?: ITreeResource[]; }) \| undefined; id?: BaseKey \| undefined; } \| undefined`                      |          | Passed to access control's `can`, such as the record's `id`                                                                                                                                        |
| `resource`       | `string`                                                                                                                                                          |          | The Refine resource, passed to access control's `can`                                                                                                                                              |
| `tooltipProps`   | `Omit<TooltipProps, "children" \| "label">`                                                                                                                       |          | Props passed to the Tooltip                                                                                                                                                                        |

<!-- props:end -->
