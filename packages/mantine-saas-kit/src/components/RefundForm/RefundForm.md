# RefundForm

<!-- description: Form for staff to refund a payment in full or in part, with a reason and a note -->

```tsx
import { RefundForm } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RefundForm.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                            | Default                                                              | Description                                                                                                            |
| ------------------- | ----------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `amount`            | `number`                                        | required                                                             | What the customer paid, in the currency's smallest unit, such as cents                                                 |
| `amountLabel`       | `string`                                        | `"Amount"`                                                           | The field of a partial refund                                                                                          |
| `cancelLabel`       | `string`                                        | `"Cancel"`                                                           |                                                                                                                        |
| `currency`          | `string`                                        | `the provider's currency`                                            | ISO 4217 code of the payment                                                                                           |
| `errorMessage`      | `React.ReactNode`                               | `"That didn't work. Try again."`                                     | Shown when `onSubmit` throws something other than an Error                                                             |
| `fullLabel`         | `(amount: string) => string`                    | `` (amount) => `Full, ${amount}` ``                                  | The full refund, from what is left to refund, formatted                                                                |
| `maxLabel`          | `(amount: string) => ReactNode`                 | `` (amount) => `Up to ${amount}` ``                                  | Under the amount, from what is left to refund, formatted                                                               |
| `modeLabel`         | `string`                                        | `"Refund"`                                                           | Names the choice between a full and a partial refund                                                                   |
| `noteLabel`         | `string`                                        | `"Note"`                                                             |                                                                                                                        |
| `onCancel`          | `() => void`                                    |                                                                      | Adds a cancel button, which calls this                                                                                 |
| `onSubmit`          | `(details: RefundDetails) => unknown`           | required                                                             | Refunds the payment. It may be async: the form stays pending, shows the error if it throws, and clears once it's done. |
| `partialLabel`      | `string`                                        | `"Partial"`                                                          |                                                                                                                        |
| `reasonLabel`       | `string`                                        | `"Reason"`                                                           |                                                                                                                        |
| `reasonPlaceholder` | `string`                                        | `"Choose a reason"`                                                  |                                                                                                                        |
| `reasons`           | `RefundReason[]`                                | required                                                             | Why staff refund, one they pick                                                                                        |
| `refunded`          | `number`                                        | `0`                                                                  | What earlier refunds gave back, in the same unit. The rest is the most the form refunds.                               |
| `refundedLabel`     | `(refunded: string, paid: string) => ReactNode` | `` (refunded, paid) => `${refunded} of ${paid} already refunded.` `` | Over the fields once part of the payment is refunded, from both amounts, formatted                                     |
| `submitLabel`       | `((amount: string) => ReactNode) \| undefined`  | ``(amount) => amount ? `Refund ${amount}` : "Refund"``               | The submit button, from the amount it refunds, formatted, when there is one                                            |

<!-- props:end -->

## Styles API

| Selector   | Element                                        |
| ---------- | ---------------------------------------------- |
| `root`     | The form                                       |
| `refunded` | What was already refunded                      |
| `mode`     | The choice between a full and a partial refund |
| `amount`   | The amount of a partial refund                 |
| `reason`   | The reason                                     |
| `note`     | The note                                       |
| `error`    | The error of a refund that didn't work         |
| `actions`  | The row of buttons                             |
