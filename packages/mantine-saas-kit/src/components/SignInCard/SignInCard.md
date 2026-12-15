# SignInCard

<!-- description: An email sign-in with a password or a link, buttons for other services such as Google or single sign-on, and links to reset the password or create an account -->

```tsx
import { SignInCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SignInCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                                | Default                                          | Description                                                                                                                                                        |
| --------------------- | ----------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `defaultEmail`        | `string`                            |                                                  | The email the field starts with, such as the one last used on this device                                                                                          |
| `description`         | `React.ReactNode`                   |                                                  |                                                                                                                                                                    |
| `emailLabel`          | `string`                            | `"Email"`                                        |                                                                                                                                                                    |
| `emailPlaceholder`    | `string`                            | `"name@company.com"`                             |                                                                                                                                                                    |
| `error`               | `React.ReactNode`                   |                                                  | An error from elsewhere, such as a provider's sign-in that failed                                                                                                  |
| `errorMessage`        | `React.ReactNode`                   | `"That didn't work. Try again."`                 | Shown when a callback throws something other than an Error                                                                                                         |
| `forgotPasswordHref`  | `string`                            |                                                  | Shows a link to reset the password, through the provider's `linkComponent`                                                                                         |
| `forgotPasswordLabel` | `string`                            | `"Forgot password?"`                             |                                                                                                                                                                    |
| `invalidEmailMessage` | `React.ReactNode`                   | `"Enter an email address like name@company.com"` |                                                                                                                                                                    |
| `methods`             | `SignInMethod[]`                    | `["password"]`                                   | The ways to sign in with an email, the first one shown first. With both, a button switches between them.                                                           |
| `onProvider`          | `(provider: string) => unknown`     |                                                  | Signs in with the picked provider's `value`. It may be async like `onSubmit`, such as while it redirects.                                                          |
| `onSubmit`            | `(values: SignInValues) => unknown` |                                                  | Signs in, or sends the link. It may be async: the button stays pending and the card shows the error if it throws. Without it, the card shows only its `providers`. |
| `orLabel`             | `string`                            | `"or"`                                           | Between the providers and the email                                                                                                                                |
| `passwordLabel`       | `string`                            | `"Password"`                                     |                                                                                                                                                                    |
| `providerLabel`       | `(label: string) => string`         | `` (label) => `Continue with ${label}` ``        | A provider's button                                                                                                                                                |
| `providers`           | `SignInProvider[]`                  |                                                  | Services to sign in with, such as Google or a company's single sign-on, each a button above the email                                                              |
| `sendLinkLabel`       | `string`                            | `"Email me a sign-in link"`                      | Button of the link method                                                                                                                                          |
| `signUpHref`          | `string`                            |                                                  | Shows a link to create an account, through the provider's `linkComponent`                                                                                          |
| `signUpLabel`         | `string`                            | `"Create an account"`                            |                                                                                                                                                                    |
| `submitLabel`         | `string`                            | `"Sign in"`                                      | Button of the password method                                                                                                                                      |
| `title`               | `React.ReactNode`                   | `"Sign in"`                                      |                                                                                                                                                                    |
| `useLinkLabel`        | `string`                            | `"Email me a link instead"`                      | Switches to the link method                                                                                                                                        |
| `usePasswordLabel`    | `string`                            | `"Use a password instead"`                       | Switches to the password method                                                                                                                                    |

<!-- props:end -->

## Styles API

| Selector      | Element                                             |
| ------------- | --------------------------------------------------- |
| `root`        | The card, a form                                    |
| `inner`       | The stack of the header, the fields and the buttons |
| `header`      | The title and the description                       |
| `title`       | The heading                                         |
| `description` | The text under the heading                          |
| `error`       | The error message                                   |
