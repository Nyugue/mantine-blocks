# PricingTable

<!-- description: Plans side by side, each with its price, what it gives and a button to pick it -->

```tsx
import { PricingTable } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PricingTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                                                              | Default                          | Description                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------- |
| `currentLabel`     | `string`                                                                                          | `"Current plan"`                 |                                                                                                    |
| `currentPlan`      | `string`                                                                                          |                                  | The plan the customer is on, which says so in place of its button                                  |
| `defaultInterval`  | `string`                                                                                          | `the first interval`             |                                                                                                    |
| `errorMessage`     | `React.ReactNode`                                                                                 | `"That didn't work. Try again."` | Shown when `onSelect` throws something other than an Error                                         |
| `interval`         | `string`                                                                                          |                                  |                                                                                                    |
| `intervals`        | `{ value: string; label: string; }[]`                                                             |                                  | Billing intervals to switch between, such as monthly and yearly, shown over the plans              |
| `onIntervalChange` | `(interval: string) => void`                                                                      |                                  |                                                                                                    |
| `onSelect`         | `(plan: PricingPlan) => unknown`                                                                  |                                  | Runs when a plan's button is clicked, pending while it does. Without it, the plans have no button. |
| `plans`            | `PricingPlan[]`                                                                                   | required                         |                                                                                                    |
| `renderPlan`       | `((plan: PricingPlan, state: { current: boolean; interval: string; }) => ReactNode) \| undefined` |                                  | Draws a plan's card above its button, in place of the name, the price and the features             |
| `selectLabel`      | `(name: string) => string`                                                                        | `` (name) => `Choose ${name}` `` |                                                                                                    |

<!-- props:end -->
