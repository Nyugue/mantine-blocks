# RefundModal

<!-- description: Dialog for staff to refund a payment in full or in part, opened by its trigger -->

```tsx
import { RefundModal } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RefundModal.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                                                                                                                 | Default                   | Description                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `amount`          | `number`                                                                                                                             | required                  | What the customer paid, in the currency's smallest unit, such as cents                                                            |
| `children`        | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                           | The trigger, usually a button, which opens the dialog on click                                                                    |
| `closeLabel`      | `string`                                                                                                                             | `"Close"`                 | Accessible name of the close button                                                                                               |
| `currency`        | `string`                                                                                                                             | `the provider's currency` | ISO 4217 code of the payment                                                                                                      |
| `disabledReason`  | `React.ReactNode`                                                                                                                    |                           | Disables the trigger and shows why, such as once the payment is fully refunded                                                    |
| `onClose`         | `() => void`                                                                                                                         |                           |                                                                                                                                   |
| `onOpen`          | `() => void`                                                                                                                         |                           | Runs when the trigger asks to open it                                                                                             |
| `onSubmit`        | `(details: RefundDetails) => unknown`                                                                                                | required                  | Refunds the payment. It may be async: the dialog stays open and pending, shows the error if it throws, and closes once it's done. |
| `opened`          | `boolean`                                                                                                                            |                           | Opens it from the app's own state, such as a menu item                                                                            |
| `reasons`         | `RefundReason[]`                                                                                                                     | required                  | Why staff refund, one they pick                                                                                                   |
| `refunded`        | `number`                                                                                                                             | `0`                       | What earlier refunds gave back, in the same unit. The rest is the most the form refunds.                                          |
| `refundFormProps` | `Omit<Partial<RefundFormProps>, "onSubmit" \| "currency" \| "reasons" \| "onCancel" \| "amount" \| "refunded">`                      |                           | Props of the `RefundForm` inside, such as its labels                                                                              |
| `title`           | `React.ReactNode`                                                                                                                    | `"Refund payment"`        |                                                                                                                                   |

<!-- props:end -->
