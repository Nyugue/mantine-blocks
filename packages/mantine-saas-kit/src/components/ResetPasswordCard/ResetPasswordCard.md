# ResetPasswordCard

<!-- description: A new password checked against your rules, from a reset link, which password managers save under the account's email -->

```tsx
import { ResetPasswordCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ResetPasswordCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                            | Default                                     | Description                                                                                                  |
| --------------------- | ------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `children`            | `React.ReactNode`               |                                             | Shown after the password field and before the button                                                         |
| `description`         | `React.ReactNode`               |                                             |                                                                                                              |
| `email`               | `string`                        |                                             | The account's email, which password managers save with the new password                                      |
| `errorMessage`        | `React.ReactNode`               | `"That didn't work. Try again."`            | Shown when `onSubmit` throws something other than an Error                                                   |
| `onSubmit`            | `(password: string) => unknown` | required                                    | Saves the new password. It may be async: the button stays pending and the card shows the error if it throws. |
| `passwordLabel`       | `string`                        | `"New password"`                            |                                                                                                              |
| `passwordRules`       | `PasswordRule[]`                |                                             | Listed under the password, which must meet them all, such as `passwordRules.minLength(12)`                   |
| `signInHref`          | `string`                        |                                             | Shows a link back to sign in, through the provider's `linkComponent`                                         |
| `signInLabel`         | `string`                        | `"Back to sign in"`                         |                                                                                                              |
| `submitLabel`         | `string`                        | `"Save the password"`                       |                                                                                                              |
| `successMessage`      | `React.ReactNode`               |                                             | A toast once the password is saved                                                                           |
| `title`               | `React.ReactNode`               | `"Choose a new password"`                   |                                                                                                              |
| `weakPasswordMessage` | `React.ReactNode`               | `"Choose a password that meets every rule"` | Shown when the password misses a rule                                                                        |

<!-- props:end -->

## Styles API

| Selector      | Element                                            |
| ------------- | -------------------------------------------------- |
| `root`        | The card, a form                                   |
| `inner`       | The stack of the header, the field and the buttons |
| `header`      | The title and the description                      |
| `title`       | The heading                                        |
| `description` | The text under the heading                         |
| `error`       | The error message                                  |
