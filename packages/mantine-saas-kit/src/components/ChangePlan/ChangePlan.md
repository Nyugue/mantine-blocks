# ChangePlan

<!-- description: Dialog that shows the plans, then what switching to the picked one costs, and switches -->

```tsx
import { ChangePlan } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ChangePlan.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                     | Type                                                                                                                                                             | Default                          | Description                                                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backLabel`              | `string`                                                                                                                                                         | `"Back"`                         |                                                                                                                                                       |
| `children`               | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined`                             |                                  | The trigger, usually a button, which opens the dialog on click                                                                                        |
| `closeLabel`             | `string`                                                                                                                                                         | `"Close"`                        | Accessible name of the close button                                                                                                                   |
| `confirmLabel`           | `string`                                                                                                                                                         | `"Confirm change"`               |                                                                                                                                                       |
| `currency`               | `string`                                                                                                                                                         | `the provider's currency`        | ISO 4217 code of the prices                                                                                                                           |
| `currentInterval`        | `string`                                                                                                                                                         |                                  | The interval the customer pays by, which the plans open on                                                                                            |
| `currentPlan`            | `string`                                                                                                                                                         |                                  | The plan the customer is on                                                                                                                           |
| `disabledReason`         | `React.ReactNode`                                                                                                                                                |                                  | Disables the trigger and shows why                                                                                                                    |
| `errorMessage`           | `React.ReactNode`                                                                                                                                                | `"That didn't work. Try again."` | Shown when `preview` or `onConfirm` throws something other than an Error                                                                              |
| `intervals`              | `{ value: string; label: string; }[]`                                                                                                                            |                                  | Billing intervals to switch between, such as monthly and yearly, shown over the plans                                                                 |
| `onClose`                | `() => void`                                                                                                                                                     |                                  |                                                                                                                                                       |
| `onConfirm`              | `(plan: PricingPlan, interval: string) => unknown`                                                                                                               | required                         | Switches to the plan. It may be async: the dialog stays open and pending, and shows the error if it throws.                                           |
| `onOpen`                 | `() => void`                                                                                                                                                     |                                  | Runs when the trigger asks to open it                                                                                                                 |
| `opened`                 | `boolean`                                                                                                                                                        |                                  | Opens it from the app's own state, such as a menu item                                                                                                |
| `planChangeSummaryProps` | `Omit<Partial<PlanChangeSummaryProps>, "currency" \| "onConfirm" \| "from" \| "to" \| "lines" \| "dueToday" \| "nextRenewal" \| "onBack">`                       |                                  | Props of the `PlanChangeSummary` it confirms with, such as its labels                                                                                 |
| `plans`                  | `PricingPlan[]`                                                                                                                                                  | required                         | The plans to pick from                                                                                                                                |
| `preview`                | `(plan: PricingPlan, interval: string) => PlanChangePreview \| Promise<PlanChangePreview>`                                                                       | required                         | What switching to the picked plan costs, shown before confirming. It may be async: the plan's button stays pending, and the error shows if it throws. |
| `pricingTableProps`      | `Omit<Partial<PricingTableProps>, "onSelect" \| "plans" \| "intervals" \| "currentPlan" \| "currentInterval" \| "currency" \| "interval" \| "onIntervalChange">` |                                  | Props of the `PricingTable` it picks from, such as its labels                                                                                         |
| `title`                  | `React.ReactNode`                                                                                                                                                | `"Change plan"`                  |                                                                                                                                                       |

<!-- props:end -->

## Styles API

| Selector  | Element                                 |
| --------- | --------------------------------------- |
| `body`    | The content under the title             |
| `plans`   | The plans to pick from                  |
| `summary` | What switching to the picked plan costs |
| `error`   | The error of a change that didn't work  |
| `actions` | The buttons at the bottom               |
