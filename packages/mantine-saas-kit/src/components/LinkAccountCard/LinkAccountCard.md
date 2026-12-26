# LinkAccountCard

<!-- description: Asks for the password of an account that already exists, to link the provider the user just signed in with to it -->

```tsx
import { LinkAccountCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from LinkAccountCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                     | Type                                             | Default                                                                                                                          | Description                                                                                                                                       |
| ------------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`               | `React.ReactNode`                                |                                                                                                                                  | Shown after the password field and before the button                                                                                              |
| `description`            | `(provider: string, email: string) => ReactNode` | `` (provider, email) => `An account already exists for ${email}. Enter its password to sign in with ${provider} from now on.` `` |                                                                                                                                                   |
| `email`                  | `string`                                         | required                                                                                                                         | The email of the account that already exists, which the provider's account shares                                                                 |
| `errorMessage`           | `React.ReactNode`                                | `"That didn't work. Try again."`                                                                                                 | Shown when `onSubmit` throws something other than an Error                                                                                        |
| `forgotPasswordHref`     | `string`                                         |                                                                                                                                  | Shows a link to reset the password, through the provider's `linkComponent`                                                                        |
| `forgotPasswordLabel`    | `string`                                         | `"Forgot password?"`                                                                                                             |                                                                                                                                                   |
| `missingPasswordMessage` | `React.ReactNode`                                | `"Enter your password"`                                                                                                          |                                                                                                                                                   |
| `onSubmit`               | `(values: LinkAccountValues) => unknown`         | required                                                                                                                         | Checks the password, then links the provider to the account. It may be async: the button stays pending and the card shows the error if it throws. |
| `passwordLabel`          | `string`                                         | `"Password"`                                                                                                                     |                                                                                                                                                   |
| `provider`               | `SignInProvider`                                 | required                                                                                                                         | The service the user just signed in with, as `SignInCard` takes it                                                                                |
| `signInHref`             | `string`                                         |                                                                                                                                  | Shows a link back to sign in, for another account, through the provider's `linkComponent`                                                         |
| `signInLabel`            | `string`                                         | `"Use another account"`                                                                                                          |                                                                                                                                                   |
| `submitLabel`            | `string`                                         | `"Link the accounts"`                                                                                                            |                                                                                                                                                   |
| `title`                  | `(provider: string) => ReactNode`                | `` (provider) => `Link ${provider} to your account` ``                                                                           |                                                                                                                                                   |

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
