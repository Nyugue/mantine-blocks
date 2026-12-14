# PaymentFailedBanner

<!-- description: A strip across the app that says the last payment failed, what it was for and when access stops, with a button to update the payment method -->

```tsx
import { PaymentFailedBanner } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PaymentFailedBanner.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                 | Type                                           | Default                          | Description                                                                                                                         |
| -------------------- | ---------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `amount`             | `number`                                       | required                         | What the failed payment was for, in the currency's smallest unit, such as cents                                                     |
| `currency`           | `string`                                       | `the provider's currency`        | ISO 4217 code of the amount                                                                                                         |
| `errorMessage`       | `React.ReactNode`                              | `"That didn't work. Try again."` | Shown when `onUpdatePayment` throws something other than an Error                                                                   |
| `icon`               | `React.ReactNode`                              | `a crossed-out card`             |                                                                                                                                     |
| `message`            | `(details: PaymentFailedDetails) => ReactNode` |                                  | The message, from the formatted amount and dates                                                                                    |
| `onUpdatePayment`    | `() => unknown`                                |                                  | Shows a button to update the payment method. It may be async: the button stays pending and the banner shows the error if it throws. |
| `retryAt`            | `DateLike`                                     |                                  | When the payment is tried again                                                                                                     |
| `suspendsAt`         | `DateLike`                                     |                                  | When access stops unless the payment goes through                                                                                   |
| `updatePaymentHref`  | `string`                                       |                                  | Shows a link to update the payment method, through the provider's `linkComponent`, in place of the button                           |
| `updatePaymentLabel` | `string`                                       | `"Update payment method"`        |                                                                                                                                     |

<!-- props:end -->

## Styles API

| Selector  | Element                                 |
| --------- | --------------------------------------- |
| `root`    | The banner, an `Alert`                  |
| `inner`   | The message and the action              |
| `message` | The message                             |
| `action`  | The button to update the payment method |
