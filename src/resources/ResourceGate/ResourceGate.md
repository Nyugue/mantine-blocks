# ResourceGate

<!-- description: A PermissionGate that asks the provider's `can`: it hides an action until the check answers, disables it with the reason `can` gives, and hides it when there's none -->

```tsx
import { ResourceGate } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## useAccess

The hook behind it asks the provider's `can` for what isn't a single action, such as a form's `readOnly`, and gives its reason as a block's `disabledReason`.

```tsx
import { useAccess } from "mantine-blocks";
```

<!-- demo:useAccess -->

## Props

<!-- props:start -->

<!-- Generated from ResourceGate.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                                                                                              | Default  | Description                                                                                                                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `action`         | `string`                                                                                                                                                          |          | The action to ask the provider's `can` about, such as `"delete"`. Hidden while the check loads, disabled with the reason when `can` refuses with one, and hidden when it refuses without one. |
| `allowed`        | `boolean`                                                                                                                                                         | `true`   | Hides the action when false, for actions the user can never take                                                                                                                              |
| `children`       | `ReactElement<{ "aria-describedby"?: string; onClick?: ((event: MouseEvent<Element, MouseEvent>) => void) \| undefined; }, string \| JSXElementConstructor<any>>` | required | The action, usually a button                                                                                                                                                                  |
| `disabledReason` | `React.ReactNode`                                                                                                                                                 |          | Disables the action and shows why, in a tooltip and to screen readers                                                                                                                         |
| `onClick`        | `(event: MouseEvent<Element, MouseEvent>) => void`                                                                                                                |          | Runs after the action's own `onClick` unless it's disabled, so the gate can sit on the trigger of a block such as `ConfirmAction`                                                             |
| `params`         | `Record<string, unknown>`                                                                                                                                         |          | Passed to `can`, for what it needs beyond the record                                                                                                                                          |
| `record`         | `unknown`                                                                                                                                                         |          | The record the action is done to, passed to `can`                                                                                                                                             |
| `resource`       | `string`                                                                                                                                                          |          | The resource's name, passed to the provider's `can`                                                                                                                                           |
| `tooltipProps`   | `Omit<TooltipProps, "children" \| "label">`                                                                                                                       |          | Props passed to the Tooltip                                                                                                                                                                   |

<!-- props:end -->

## API

<!-- api:useAccess:start -->

<!-- Generated from useAccess.ts by scripts/docgen.mjs: edit the JSDoc, not this table -->

### useAccess

#### Parameters

| Parameter          | Type                      | Default  | Description                                                                                   |
| ------------------ | ------------------------- | -------- | --------------------------------------------------------------------------------------------- |
| `options.resource` | `string`                  |          | The resource's name                                                                           |
| `options.action`   | `string`                  | required | What the user wants to do, such as `"delete"`, or the name of one of the resource's `actions` |
| `options.record`   | `unknown`                 |          | The record it's done to, when there is one                                                    |
| `options.params`   | `Record<string, unknown>` |          | What the check was given beyond the record                                                    |

#### Returns

| Field            | Type        | Description                                                         |
| ---------------- | ----------- | ------------------------------------------------------------------- |
| `can`            | `boolean`   | Whether the provider's `can` allows it, false until it answers      |
| `allowed`        | `boolean`   | False while the check loads and when `can` refuses without a reason |
| `disabledReason` | `ReactNode` | The reason `can` gave for refusing, for a block's `disabledReason`  |

<!-- api:useAccess:end -->
