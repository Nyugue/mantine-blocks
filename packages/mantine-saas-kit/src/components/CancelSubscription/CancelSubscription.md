# CancelSubscription

<!-- description: Dialog that asks why a customer cancels, may make them an offer, then says when access ends and cancels -->

```tsx
import { CancelSubscription } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CancelSubscription.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                                                                                                                                 | Default                                                                                                                                                 | Description                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `backLabel`      | `string`                                                                                                                             | `"Back"`                                                                                                                                                |                                                                                                                              |
| `children`       | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                                                                                                                         | The trigger, usually a button, which opens the dialog on click                                                               |
| `closeLabel`     | `string`                                                                                                                             | `"Close"`                                                                                                                                               | Accessible name of the close button                                                                                          |
| `commentLabel`   | `string`                                                                                                                             | `"Anything we could have done better?"`                                                                                                                 |                                                                                                                              |
| `confirmLabel`   | `string`                                                                                                                             | `"Cancel subscription"`                                                                                                                                 |                                                                                                                              |
| `consequence`    | `((date: string) => ReactNode) \| undefined`                                                                                         | ``(date) => date ? `You keep access until ${date}. After that, you won't be charged again.` : "Your access ends now, and you won't be charged again."`` | What cancelling does, from the formatted end of access                                                                       |
| `continueLabel`  | `string`                                                                                                                             | `"Continue"`                                                                                                                                            |                                                                                                                              |
| `disabledReason` | `React.ReactNode`                                                                                                                    |                                                                                                                                                         | Disables the trigger and shows why                                                                                           |
| `endsAt`         | `DateLike`                                                                                                                           |                                                                                                                                                         | When access ends, which the confirmation says                                                                                |
| `errorMessage`   | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                                                                                                                        | Shown when `onCancel` or the offer's `onAccept` throws something other than an Error                                         |
| `keepLabel`      | `string`                                                                                                                             | `"Keep my subscription"`                                                                                                                                |                                                                                                                              |
| `offer`          | `(details: CancellationDetails) => CancellationOffer \| null`                                                                        |                                                                                                                                                         | A step between the reason and the confirmation, such as a discount or a pause, from the reason given. `null` skips the step. |
| `onCancel`       | `(details: CancellationDetails) => unknown`                                                                                          | required                                                                                                                                                | Cancels the subscription. It may be async: the dialog stays open and pending, and shows the error if it throws.              |
| `onClose`        | `() => void`                                                                                                                         |                                                                                                                                                         |                                                                                                                              |
| `onOpen`         | `() => void`                                                                                                                         |                                                                                                                                                         | Runs when the trigger asks to open it                                                                                        |
| `opened`         | `boolean`                                                                                                                            |                                                                                                                                                         | Opens it from the app's own state, such as a menu item                                                                       |
| `reasons`        | `CancellationReason[]`                                                                                                               | required                                                                                                                                                | Why the customer leaves, one they may pick                                                                                   |
| `reasonsLabel`   | `string`                                                                                                                             | `"Why are you cancelling?"`                                                                                                                             |                                                                                                                              |
| `title`          | `React.ReactNode`                                                                                                                    | `"Cancel your subscription"`                                                                                                                            |                                                                                                                              |
| `withComment`    | `boolean`                                                                                                                            | `true`                                                                                                                                                  | Asks for a comment under the reasons                                                                                         |

<!-- props:end -->

## Styles API

| Selector      | Element                     |
| ------------- | --------------------------- |
| `body`        | The content under the title |
| `reasons`     | The reasons to pick from    |
| `comment`     | The comment field           |
| `offer`       | What the offer gives        |
| `consequence` | What cancelling does        |
| `actions`     | The buttons at the bottom   |
| `error`       | The error message           |
