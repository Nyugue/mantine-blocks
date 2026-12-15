# UpgradeGate

<!-- description: Locks a feature behind a plan: in its place, says which plan has it, with a button to upgrade, and can show the feature faded behind -->

```tsx
import { UpgradeGate } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from UpgradeGate.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type                          | Default                                    | Description                                                                                                     |
| -------------- | ----------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `allowed`      | `boolean`                     | required                                   | Whether the plan includes the feature. When it does, `children` render as they are.                             |
| `children`     | `React.ReactNode`             | required                                   | The feature                                                                                                     |
| `description`  | `React.ReactNode`             | `"Upgrade your plan to use this feature."` |                                                                                                                 |
| `errorMessage` | `React.ReactNode`             | `"That didn't work. Try again."`           | Shown when `onUpgrade` throws something other than an Error                                                     |
| `onUpgrade`    | `() => unknown`               |                                            | Shows a button to upgrade. It may be async: the button stays pending and the gate shows the error if it throws. |
| `plan`         | `string`                      | required                                   | The plan that includes the feature, such as "Business"                                                          |
| `title`        | `(plan: string) => ReactNode` | `` (plan) => `Available on ${plan}` ``     |                                                                                                                 |
| `upgradeHref`  | `string`                      |                                            | Shows a link to upgrade, through the provider's `linkComponent`, in place of the button                         |
| `upgradeLabel` | `string`                      | `"Upgrade"`                                |                                                                                                                 |
| `withPreview`  | `boolean`                     | `false`                                    | Shows the feature behind the gate, faded and out of reach, so users see what they'd get                         |

<!-- props:end -->

## Styles API

| Selector  | Element                                         |
| --------- | ----------------------------------------------- |
| `root`    | The wrapper, while the feature is locked        |
| `preview` | The feature behind the gate, with `withPreview` |
| `gate`    | The message, an `EmptyState`                    |
| `actions` | The upgrade button's row                        |
| `button`  | The upgrade button                              |
| `error`   | The error of an upgrade that didn't work        |
