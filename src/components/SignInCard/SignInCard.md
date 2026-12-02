# SignInCard

<!-- description: An email sign-in with a password or a link, single sign-on, and links to reset the password or create an account -->

```tsx
import { SignInCard } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SignInCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                                | Default                                          | Description                                                                                                       |
| --------------------- | ----------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `defaultEmail`        | `string`                            |                                                  |                                                                                                                   |
| `description`         | `React.ReactNode`                   |                                                  |                                                                                                                   |
| `emailLabel`          | `React.ReactNode`                   | `"Email"`                                        |                                                                                                                   |
| `emailPlaceholder`    | `string`                            | `"name@company.com"`                             |                                                                                                                   |
| `error`               | `React.ReactNode`                   |                                                  | An error from elsewhere, such as a single sign-on that failed                                                     |
| `errorMessage`        | `React.ReactNode`                   | `"That didn't work. Try again."`                 | Shown when a callback throws something other than an Error                                                        |
| `forgotPasswordHref`  | `string`                            |                                                  | Shows a link to reset the password, through the provider's `linkComponent`                                        |
| `forgotPasswordLabel` | `React.ReactNode`                   | `"Forgot password?"`                             |                                                                                                                   |
| `invalidEmailMessage` | `React.ReactNode`                   | `"Enter an email address like name@company.com"` |                                                                                                                   |
| `methods`             | `SignInMethod[]`                    | `["password"]`                                   | The ways to sign in with an email, the first one shown first. With both, a button switches between them.          |
| `onSso`               | `() => unknown`                     |                                                  | Adds a single sign-on button above the email, which may be async like `onSubmit`                                  |
| `onSubmit`            | `(values: SignInValues) => unknown` | required                                         | Signs in, or sends the link. It may be async: the button stays pending and the card shows the error if it throws. |
| `orLabel`             | `React.ReactNode`                   | `"or"`                                           | Between the single sign-on button and the email                                                                   |
| `passwordLabel`       | `React.ReactNode`                   | `"Password"`                                     |                                                                                                                   |
| `sendLinkLabel`       | `React.ReactNode`                   | `"Email me a sign-in link"`                      | Button of the link method                                                                                         |
| `signInLabel`         | `React.ReactNode`                   | `"Sign in"`                                      | Button of the password method                                                                                     |
| `signUpHref`          | `string`                            |                                                  | Shows a link to create an account, through the provider's `linkComponent`                                         |
| `signUpLabel`         | `React.ReactNode`                   | `"Create an account"`                            |                                                                                                                   |
| `ssoLabel`            | `React.ReactNode`                   | `"Continue with SSO"`                            |                                                                                                                   |
| `title`               | `React.ReactNode`                   | `"Sign in"`                                      |                                                                                                                   |
| `useLinkLabel`        | `React.ReactNode`                   | `"Email me a link instead"`                      | Switches to the link method                                                                                       |
| `usePasswordLabel`    | `React.ReactNode`                   | `"Use a password instead"`                       | Switches to the password method                                                                                   |

<!-- props:end -->
