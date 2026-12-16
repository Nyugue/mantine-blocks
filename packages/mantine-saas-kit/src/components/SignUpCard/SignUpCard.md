# SignUpCard

<!-- description: An account creation with a name, an email and a password checked against your rules, which can then ask to check the email, buttons for other services such as Google or single sign-on, and a link to sign in -->

```tsx
import { SignUpCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SignUpCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type                                                    | Default                                                                                       | Description                                                                                                                                                                |
| ---------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backLabel`            | `string`                                                | `"Use a different email"`                                                                     | The button back to the form, once the email is sent                                                                                                                        |
| `children`             | `React.ReactNode`                                       |                                                                                               | Shown after the card's own fields and before its button, such as the app's own fields or a terms checkbox, whose state the app holds. `onSubmit` may throw to refuse them. |
| `defaultEmail`         | `string`                                                |                                                                                               | The email the field starts with, such as the one an invitation went to                                                                                                     |
| `description`          | `React.ReactNode`                                       |                                                                                               |                                                                                                                                                                            |
| `emailLabel`           | `string`                                                | `"Work email"`                                                                                |                                                                                                                                                                            |
| `emailPlaceholder`     | `string`                                                | `"name@company.com"`                                                                          |                                                                                                                                                                            |
| `error`                | `React.ReactNode`                                       |                                                                                               | An error from elsewhere, such as a provider's sign-up that failed                                                                                                          |
| `errorMessage`         | `React.ReactNode`                                       | `"That didn't work. Try again."`                                                              | Shown when a callback throws something other than an Error                                                                                                                 |
| `invalidEmailMessage`  | `React.ReactNode`                                       | `"Enter an email address like name@company.com"`                                              |                                                                                                                                                                            |
| `missingNameMessage`   | `React.ReactNode`                                       | `"Enter your name"`                                                                           |                                                                                                                                                                            |
| `nameLabel`            | `string`                                                | `"Name"`                                                                                      |                                                                                                                                                                            |
| `onProvider`           | `(provider: string) => unknown`                         |                                                                                               | Signs up with the picked provider's `value`. It may be async like `onSubmit`, such as while it redirects.                                                                  |
| `onResend`             | `(email: string) => unknown`                            |                                                                                               | Sends the email again, with `withCheckEmail`. It may be async: the button stays pending and the card shows the error if it throws. Without it, there's no resend button.   |
| `onSubmit`             | `(values: SignUpValues) => unknown`                     |                                                                                               | Creates the account. It may be async: the button stays pending and the card shows the error if it throws. Without it, the card shows only its `providers`.                 |
| `orLabel`              | `string`                                                | `"or"`                                                                                        | Between the providers and the fields                                                                                                                                       |
| `passwordLabel`        | `string`                                                | `"Password"`                                                                                  |                                                                                                                                                                            |
| `passwordRules`        | `PasswordRule[]`                                        |                                                                                               | Listed under the password, which must meet them all, such as `passwordRules.minLength(12)`                                                                                 |
| `providerLabel`        | `(label: string) => string`                             | `` (label) => `Continue with ${label}` ``                                                     | A provider's button                                                                                                                                                        |
| `providers`            | `SignInProvider[]`                                      |                                                                                               | Services to sign up with, such as Google or a company's single sign-on, each a button above the fields                                                                     |
| `resendCooldown`       | `number`                                                | `30`                                                                                          | Seconds before the email can be sent again, once sent                                                                                                                      |
| `resendCountdownLabel` | `(seconds: number, formattedSeconds: string) => string` | `` (seconds, formattedSeconds) => `Resend in ${formattedSeconds}s` ``                         | The resend button during the cooldown                                                                                                                                      |
| `resendLabel`          | `string`                                                | `"Resend the email"`                                                                          |                                                                                                                                                                            |
| `resentMessage`        | `React.ReactNode`                                       | `"We sent the email again."`                                                                  | Shown once the email went again                                                                                                                                            |
| `sentDescription`      | `(email: string) => ReactNode`                          | `` (email) => `We sent an email to ${email}. Open the link in it to confirm your address.` `` | Description once the email is sent                                                                                                                                         |
| `sentTitle`            | `React.ReactNode`                                       | `"Check your email"`                                                                          | Title once the email is sent, with `withCheckEmail`                                                                                                                        |
| `signInHref`           | `string`                                                |                                                                                               | Shows a link to sign in, through the provider's `linkComponent`                                                                                                            |
| `signInLabel`          | `string`                                                | `"I already have an account"`                                                                 |                                                                                                                                                                            |
| `submitLabel`          | `string`                                                | `"Create account"`                                                                            |                                                                                                                                                                            |
| `terms`                | `React.ReactNode`                                       |                                                                                               | Under the button, such as links to the terms and the privacy policy                                                                                                        |
| `title`                | `React.ReactNode`                                       | `"Create your account"`                                                                       |                                                                                                                                                                            |
| `weakPasswordMessage`  | `React.ReactNode`                                       | `"Choose a password that meets every rule"`                                                   | Shown when the password misses a rule                                                                                                                                      |
| `withCheckEmail`       | `boolean`                                               |                                                                                               | Once `onSubmit` resolves, asks to check the email, such as to confirm the address before signing in                                                                        |
| `withName`             | `boolean`                                               | `true`                                                                                        | Asks for a name                                                                                                                                                            |

<!-- props:end -->

## Styles API

With `withCheckEmail`, once the account is created, the card renders a `CheckEmailCard`, which takes the same selectors.

| Selector      | Element                                             |
| ------------- | --------------------------------------------------- |
| `root`        | The card, a form                                    |
| `inner`       | The stack of the header, the fields and the buttons |
| `header`      | The title and the description                       |
| `title`       | The heading                                         |
| `description` | The text under the heading                          |
| `terms`       | The text under the button                           |
| `error`       | The error message                                   |
| `icon`        | The envelope, once the email is sent                |
| `resent`      | The message once the email is sent again            |
