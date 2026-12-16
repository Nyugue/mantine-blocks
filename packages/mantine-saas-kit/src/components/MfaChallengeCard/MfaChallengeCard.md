# MfaChallengeCard

<!-- description: The second step of signing in: the code from the authenticator app, or a recovery code -->

```tsx
import { MfaChallengeCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from MfaChallengeCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                         | Type                                           | Default                                                                                     | Description                                                                                                                               |
| ---------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `children`                   | `React.ReactNode`                              |                                                                                             | Shown after the code and before the button, such as a "trust this device" checkbox, whose state the app holds                             |
| `codeLabel`                  | `string`                                       | `"Code"`                                                                                    | Read before each digit's position, such as "Code 1 of 6"                                                                                  |
| `codeLength`                 | `number`                                       | `6`                                                                                         |                                                                                                                                           |
| `description`                | `React.ReactNode`                              | `"Enter the code from your authenticator app."`                                             | Under the title, with the app's code                                                                                                      |
| `digitLabel`                 | `(position: number, length: number) => string` | `` `${codeLabel} ${position} of ${length}` ``                                               | Accessible name of each digit of the code                                                                                                 |
| `errorMessage`               | `React.ReactNode`                              | `"That code didn't work. Try again."`                                                       | Shown when `onSubmit` throws something other than an Error                                                                                |
| `incompleteCodeMessage`      | `React.ReactNode`                              | `"Enter every digit of the code"`                                                           | Under the digits when the code is sent incomplete                                                                                         |
| `missingRecoveryCodeMessage` | `React.ReactNode`                              | `"Enter a recovery code"`                                                                   |                                                                                                                                           |
| `onSubmit`                   | `(values: MfaChallengeCardValues) => unknown`  | required                                                                                    | Checks the code from the authenticator app, or a recovery code. It may be async: the card stays pending and shows the error if it throws. |
| `recoveryCodeLabel`          | `string`                                       | `"Recovery code"`                                                                           |                                                                                                                                           |
| `recoveryDescription`        | `React.ReactNode`                              | `"Enter one of the recovery codes you saved when you turned on two-factor authentication."` | Under the title, with a recovery code                                                                                                     |
| `signInHref`                 | `string`                                       |                                                                                             | Shows a link back to sign in, through the provider's `linkComponent`                                                                      |
| `signInLabel`                | `string`                                       | `"Back to sign in"`                                                                         |                                                                                                                                           |
| `submitLabel`                | `string`                                       | `"Verify"`                                                                                  |                                                                                                                                           |
| `title`                      | `React.ReactNode`                              | `"Two-factor authentication"`                                                               |                                                                                                                                           |
| `useAppLabel`                | `string`                                       | `"Use your authenticator app instead"`                                                      |                                                                                                                                           |
| `useRecoveryLabel`           | `string`                                       | `"Use a recovery code instead"`                                                             |                                                                                                                                           |

<!-- props:end -->

## Styles API

| Selector      | Element                                         |
| ------------- | ----------------------------------------------- |
| `root`        | The card, a form                                |
| `inner`       | The stack of the header, the code and the links |
| `header`      | The title and the description                   |
| `title`       | The heading                                     |
| `description` | The text under the heading                      |
| `error`       | The error message                               |
