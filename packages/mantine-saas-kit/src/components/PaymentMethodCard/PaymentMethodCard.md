# PaymentMethodCard

<!-- description: The card or bank account a customer pays with, which warns when the card is about to expire -->

```tsx
import { PaymentMethodCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PaymentMethodCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                    | Type                                       | Default                                                      | Description                                                                                                               |
| ----------------------- | ------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `addLabel`              | `string`                                   | `"Add a payment method"`                                     |                                                                                                                           |
| `brandLabels`           | `Record<string, string>`                   | `Visa, Mastercard, American Express and other common brands` | The name of each card brand                                                                                               |
| `cardLabel`             | `(brand: string, last4: string) => string` | `` (brand, last4) => `${brand} ending in ${last4}` ``        |                                                                                                                           |
| `emptyLabel`            | `string`                                   | `"No payment method on file"`                                |                                                                                                                           |
| `errorMessage`          | `React.ReactNode`                          | `"That didn't work. Try again."`                             | Shown when `onUpdate` throws something other than an Error                                                                |
| `expiredLabel`          | `(date: string) => string`                 | `` (date) => `Expired ${date}` ``                            | Shown in the danger colour                                                                                                |
| `expiresLabel`          | `(date: string) => string`                 | `` (date) => `Expires ${date}` ``                            |                                                                                                                           |
| `expiresThisMonthLabel` | `string`                                   | `"Expires this month"`                                       | Shown in the warning colour                                                                                               |
| `method`                | `PaymentMethod \| null`                    | required                                                     | `null` when there's none on file, which shows `emptyLabel` and `addLabel`                                                 |
| `onUpdate`              | `() => unknown`                            |                                                              | Shows a button to update the method, or to add one, which may be async: it stays pending and shows the error if it throws |
| `sepaLabel`             | `(last4: string) => string`                | `` (last4) => `SEPA Direct Debit ending in ${last4}` ``      |                                                                                                                           |
| `updateLabel`           | `string`                                   | `"Update"`                                                   |                                                                                                                           |

<!-- props:end -->

## Styles API

| Selector  | Element                                      |
| --------- | -------------------------------------------- |
| `root`    | The card                                     |
| `icon`    | The card or bank icon                        |
| `body`    | The label and the details                    |
| `label`   | The brand and last digits                    |
| `details` | The holder or bank, and the expiry           |
| `expiry`  | The expiry, coloured when it's close or past |
| `action`  | The button to update or add a payment method |
| `error`   | The error message                            |
