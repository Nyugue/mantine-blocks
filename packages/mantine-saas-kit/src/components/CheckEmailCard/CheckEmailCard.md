# CheckEmailCard

<!-- description: Asks to open the email just sent, with a resend after a cooldown and a link back to sign in -->

```tsx
import { CheckEmailCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from CheckEmailCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type                                                    | Default                                                                           | Description                                                                                                                                        |
| ---------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backLabel`            | `string`                                                | `"Use a different email"`                                                         |                                                                                                                                                    |
| `description`          | `(email: string) => ReactNode`                          | `` (email) => `We sent an email to ${email}. Open the link in it to continue.` `` |                                                                                                                                                    |
| `email`                | `string`                                                | required                                                                          | Where the email went                                                                                                                               |
| `errorMessage`         | `React.ReactNode`                                       | `"That didn't work. Try again."`                                                  | Shown when `onResend` throws something other than an Error                                                                                         |
| `onBack`               | `() => void`                                            |                                                                                   | Shows a button back to the form the email was typed in, such as to fix the address                                                                 |
| `onResend`             | `() => unknown`                                         |                                                                                   | Sends the email again, and may be async: the button stays pending and the card shows the error if it throws. Without it, there's no resend button. |
| `resendCooldown`       | `number`                                                | `30`                                                                              | Seconds before the email can be sent again, counted from when the card shows and from each resend                                                  |
| `resendCountdownLabel` | `(seconds: number, formattedSeconds: string) => string` | `` (seconds, formattedSeconds) => `Resend in ${formattedSeconds}s` ``             | The resend button during the cooldown                                                                                                              |
| `resendLabel`          | `string`                                                | `"Resend the email"`                                                              |                                                                                                                                                    |
| `resentMessage`        | `React.ReactNode`                                       | `"We sent the email again."`                                                      | Shown once the email went again                                                                                                                    |
| `signInHref`           | `string`                                                |                                                                                   | Shows a link back to sign in, through the provider's `linkComponent`                                                                               |
| `signInLabel`          | `string`                                                | `"Back to sign in"`                                                               |                                                                                                                                                    |
| `title`                | `React.ReactNode`                                       | `"Check your email"`                                                              |                                                                                                                                                    |

<!-- props:end -->

## Styles API

| Selector      | Element                                           |
| ------------- | ------------------------------------------------- |
| `root`        | The card                                          |
| `inner`       | The stack of the icon, the header and the buttons |
| `icon`        | The mail icon                                     |
| `header`      | The title and the description                     |
| `title`       | The heading                                       |
| `description` | The text under the heading                        |
| `error`       | The error message                                 |
| `resent`      | The message once the email is sent again          |
