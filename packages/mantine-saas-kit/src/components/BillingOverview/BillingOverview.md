# BillingOverview

<!-- description: The plan a customer is on, its status and price, the next invoice and the payment method -->

```tsx
import { BillingOverview } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from BillingOverview.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                 | Type                                                            | Default                                                                 | Description                                                                                          |
| -------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `changePlanLabel`    | `string`                                                        | `"Change plan"`                                                         |                                                                                                      |
| `children`           | `React.ReactNode`                                               |                                                                         | Under the figures, such as usage meters                                                              |
| `currency`           | `string`                                                        | `the provider's currency`                                               | ISO 4217 code of the amounts                                                                         |
| `dueLabel`           | `string`                                                        | `"Due on"`                                                              |                                                                                                      |
| `endsAt`             | `DateLike`                                                      |                                                                         | When the plan ends, such as after it was cancelled, in place of `renewsAt`                           |
| `endsLabel`          | `(date: string) => string`                                      | `` (date) => `Ends on ${date}` ``                                       |                                                                                                      |
| `errorMessage`       | `React.ReactNode`                                               | `"That didn't work. Try again."`                                        | Shown when `onChangePlan` or `onUpdatePayment` throws something other than an Error                  |
| `nextInvoice`        | `{ amount: number; dueAt: DateLike; }`                          |                                                                         |                                                                                                      |
| `nextInvoiceLabel`   | `string`                                                        | `"Next invoice"`                                                        |                                                                                                      |
| `onChangePlan`       | `() => unknown`                                                 |                                                                         | Shows a button to change plan, which may be async: it stays pending and shows the error if it throws |
| `onUpdatePayment`    | `() => unknown`                                                 |                                                                         | Shows a button to update the payment method, which may be async                                      |
| `paymentMethod`      | `PaymentMethod \| null`                                         |                                                                         | The method the plan is paid with, `null` when there's none on file                                   |
| `paymentMethodLabel` | `string`                                                        | `"Payment method"`                                                      |                                                                                                      |
| `paymentMethodProps` | `Omit<Partial<PaymentMethodCardProps>, "method" \| "onUpdate">` |                                                                         | Props of the `PaymentMethodCard`, such as its labels                                                 |
| `plan`               | `React.ReactNode`                                               | required                                                                | The plan's name                                                                                      |
| `price`              | `BillingPrice`                                                  |                                                                         |                                                                                                      |
| `priceLabel`         | `((amount: string, interval: string) => string) \| undefined`   | ``(amount, interval) => interval ? `${amount} / ${interval}` : amount`` |                                                                                                      |
| `renewsAt`           | `DateLike`                                                      |                                                                         | When the plan renews                                                                                 |
| `renewsLabel`        | `(date: string) => string`                                      | `` (date) => `Renews on ${date}` ``                                     |                                                                                                      |
| `status`             | `string`                                                        |                                                                         | The subscription's status, such as "active" or "past_due"                                            |
| `statusLabels`       | `Record<string, string>`                                        | `the status in words`                                                   | Shown in the status badge, by status                                                                 |
| `statusNamespace`    | `string`                                                        | `"subscription"`                                                        | Colours come from `BlocksProvider`'s `statuses` under this name                                      |

<!-- props:end -->

## Styles API

| Selector        | Element                                |
| --------------- | -------------------------------------- |
| `root`          | The panel                              |
| `header`        | The plan, its price and the button     |
| `title`         | The plan's name                        |
| `price`         | The price and the renewal or end date  |
| `action`        | The button to change plan              |
| `figures`       | The next invoice's amount and due date |
| `paymentMethod` | The payment method                     |
| `error`         | The error message                      |
