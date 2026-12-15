# SessionExpiredCard

<!-- description: The page shown once a session has expired or was signed out, with the account it was and a button to sign in again -->

```tsx
import { SessionExpiredCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SessionExpiredCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop           | Type              | Default                                                                | Description                                                                                                           |
| -------------- | ----------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `description`  | `React.ReactNode` | `"For your security, you were signed out. Sign in again to continue."` |                                                                                                                       |
| `email`        | `string`          |                                                                        | The account that was signed in                                                                                        |
| `errorMessage` | `React.ReactNode` | `"That didn't work. Try again."`                                       | Shown when `onSubmit` throws something other than an Error                                                            |
| `onSubmit`     | `() => unknown`   |                                                                        | Shows a button to sign in again. It may be async: the button stays pending and the card shows the error if it throws. |
| `signInHref`   | `string`          |                                                                        | Shows a link to sign in again, through the provider's `linkComponent`, in place of the button                         |
| `submitLabel`  | `string`          | `"Sign in again"`                                                      |                                                                                                                       |
| `title`        | `React.ReactNode` | `"Your session expired"`                                               |                                                                                                                       |

<!-- props:end -->

## Styles API

| Selector      | Element                                             |
| ------------- | --------------------------------------------------- |
| `root`        | The card, a form                                    |
| `inner`       | The stack of the header, the account and the button |
| `header`      | The title and the description                       |
| `title`       | The heading                                         |
| `description` | The text under the heading                          |
| `account`     | The account that was signed in                      |
| `error`       | The error message                                   |
