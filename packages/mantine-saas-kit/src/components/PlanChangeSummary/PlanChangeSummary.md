# PlanChangeSummary

<!-- description: What switching plan costs today and at the next renewal, with a button to confirm, for a modal opened from the pricing table -->

```tsx
import { PlanChangeSummary } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PlanChangeSummary.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                                                          | Default                                                                 | Description                                                                                                                                  |
| ------------------ | ------------------------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `backLabel`        | `string`                                                      | `"Back"`                                                                |                                                                                                                                              |
| `confirmLabel`     | `string`                                                      | `"Confirm change"`                                                      |                                                                                                                                              |
| `currency`         | `string`                                                      | `the provider's currency`                                               | ISO 4217 code                                                                                                                                |
| `dueToday`         | `number`                                                      | required                                                                | In the currency's smallest unit                                                                                                              |
| `dueTodayLabel`    | `string`                                                      | `"Due today"`                                                           |                                                                                                                                              |
| `errorMessage`     | `React.ReactNode`                                             | `"That didn't work. Try again."`                                        | Shown when `onConfirm` throws something other than an Error                                                                                  |
| `from`             | `PlanSummary`                                                 | required                                                                | The plan the customer is on                                                                                                                  |
| `fromLabel`        | `string`                                                      | `"Current plan"`                                                        | Above the plan the customer is on                                                                                                            |
| `lines`            | `PlanChangeLine[]`                                            |                                                                         | What makes up the amount due today, such as the unused time on the current plan as a credit                                                  |
| `nextRenewal`      | `{ amount: number; renewsAt: DateLike; }`                     |                                                                         | What the new plan costs at its next renewal, and when                                                                                        |
| `nextRenewalLabel` | `(amount: string, date: string) => string`                    | `` (amount, date) => `Then ${amount} on ${date}` ``                     |                                                                                                                                              |
| `onBack`           | `() => void`                                                  |                                                                         | Shows a button to go back, such as to the plans or out of the modal                                                                          |
| `onConfirm`        | `() => unknown`                                               |                                                                         | Changes the plan, from a button that shows only when it's given. It may be async: the button stays pending and the error shows if it throws. |
| `priceLabel`       | `((amount: string, interval: string) => string) \| undefined` | ``(amount, interval) => interval ? `${amount} / ${interval}` : amount`` |                                                                                                                                              |
| `to`               | `PlanSummary`                                                 | required                                                                | The plan they switch to                                                                                                                      |
| `toLabel`          | `string`                                                      | `"New plan"`                                                            | Above the plan they switch to                                                                                                                |

<!-- props:end -->

## Styles API

| Selector  | Element                                     |
| --------- | ------------------------------------------- |
| `root`    | The wrapper                                 |
| `plans`   | The current and the new plan                |
| `plan`    | A plan's card                               |
| `lines`   | The line items                              |
| `line`    | A line item and its amount                  |
| `total`   | The amount due today                        |
| `renewal` | What the new plan costs at its next renewal |
| `footer`  | The buttons                                 |
| `error`   | The error message                           |
