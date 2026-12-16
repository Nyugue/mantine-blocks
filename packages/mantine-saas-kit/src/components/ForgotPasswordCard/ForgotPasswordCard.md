# ForgotPasswordCard

<!-- description: Asks for an email to send a password reset link to, then asks to check that email, with a resend -->

```tsx
import { ForgotPasswordCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ForgotPasswordCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type                                                    | Default                                                                                     | Description                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backLabel`            | `string`                                                | `"Use a different email"`                                                                   | The button back to the form, once the email is sent                                                                                                            |
| `children`             | `React.ReactNode`                                       |                                                                                             | Shown after the email field and before the button, such as a captcha                                                                                           |
| `defaultEmail`         | `string`                                                |                                                                                             | The email the field starts with, such as the one typed on the sign-in page                                                                                     |
| `description`          | `React.ReactNode`                                       | `"Enter your email and we'll send you a link to choose a new password."`                    |                                                                                                                                                                |
| `emailLabel`           | `string`                                                | `"Email"`                                                                                   |                                                                                                                                                                |
| `emailPlaceholder`     | `string`                                                | `"name@company.com"`                                                                        |                                                                                                                                                                |
| `errorMessage`         | `React.ReactNode`                                       | `"That didn't work. Try again."`                                                            | Shown when `onSubmit` throws something other than an Error                                                                                                     |
| `invalidEmailMessage`  | `React.ReactNode`                                       | `"Enter an email address like name@company.com"`                                            |                                                                                                                                                                |
| `onSubmit`             | `(email: string) => unknown`                            | required                                                                                    | Sends the reset link. It may be async: the button stays pending and the card shows the error if it throws. Once it resolves, the card asks to check the email. |
| `resendCooldown`       | `number`                                                | `30`                                                                                        | Seconds before the link can be sent again, once sent                                                                                                           |
| `resendCountdownLabel` | `(seconds: number, formattedSeconds: string) => string` | `` (seconds, formattedSeconds) => `Resend in ${formattedSeconds}s` ``                       | The resend button during the cooldown                                                                                                                          |
| `resendLabel`          | `string`                                                | `"Resend the email"`                                                                        | The resend button, once the link is sent                                                                                                                       |
| `resentMessage`        | `React.ReactNode`                                       | `"We sent the email again."`                                                                | Shown once the link went again                                                                                                                                 |
| `sentDescription`      | `(email: string) => ReactNode`                          | `` (email) => `If an account uses ${email}, we sent it a link to choose a new password.` `` | Description once the link is sent                                                                                                                              |
| `sentTitle`            | `React.ReactNode`                                       | `"Check your email"`                                                                        | Title once the link is sent                                                                                                                                    |
| `signInHref`           | `string`                                                |                                                                                             | Shows a link back to sign in, through the provider's `linkComponent`                                                                                           |
| `signInLabel`          | `string`                                                | `"Back to sign in"`                                                                         |                                                                                                                                                                |
| `submitLabel`          | `string`                                                | `"Send the link"`                                                                           |                                                                                                                                                                |
| `title`                | `React.ReactNode`                                       | `"Reset your password"`                                                                     |                                                                                                                                                                |

<!-- props:end -->

## Styles API

Once the link is sent, the card renders a `CheckEmailCard`, which takes the same selectors.

| Selector      | Element                                            |
| ------------- | -------------------------------------------------- |
| `root`        | The card, a form                                   |
| `inner`       | The stack of the header, the field and the buttons |
| `header`      | The title and the description                      |
| `title`       | The heading                                        |
| `description` | The text under the heading                         |
| `error`       | The error message                                  |
| `icon`        | The envelope, once the link is sent                |
| `resent`      | The message once the email is sent again           |
