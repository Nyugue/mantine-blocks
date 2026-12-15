# ReauthModal

<!-- description: Dialog that asks a signed-in user for their password, an authenticator code or a provider again before a sensitive action -->

```tsx
import { ReauthModal } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ReauthModal.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                   | Type                                                                                                                                 | Default                                         | Description                                                                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cancelLabel`          | `string`                                                                                                                             | `"Cancel"`                                      |                                                                                                                                                                           |
| `children`             | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                 | The trigger, usually a button, which opens the dialog on click                                                                                                            |
| `closeLabel`           | `string`                                                                                                                             | `"Close"`                                       | Accessible name of the close button                                                                                                                                       |
| `codeDescription`      | `React.ReactNode`                                                                                                                    | `"Enter the code from your authenticator app."` | With the code                                                                                                                                                             |
| `codeLabel`            | `string`                                                                                                                             | `"Code"`                                        | Read before each digit's position, such as "Code 1 of 6"                                                                                                                  |
| `codeLength`           | `number`                                                                                                                             | `6`                                             |                                                                                                                                                                           |
| `description`          | `React.ReactNode`                                                                                                                    | `"Enter your password to continue."`            | With the password                                                                                                                                                         |
| `email`                | `string`                                                                                                                             |                                                 | The signed-in account, shown so it's clear who confirms                                                                                                                   |
| `errorMessage`         | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                | Shown when a callback throws something other than an Error                                                                                                                |
| `methods`              | `ReauthMethod[]`                                                                                                                     | `["password"]`                                  | The ways to confirm, the first one shown first. With both, a link switches between them.                                                                                  |
| `onClose`              | `() => void`                                                                                                                         |                                                 |                                                                                                                                                                           |
| `onConfirmed`          | `() => void`                                                                                                                         |                                                 | Runs once `onSubmit` or `onProvider` succeeds and the dialog closes, such as to show what needed confirming                                                               |
| `onOpen`               | `() => void`                                                                                                                         |                                                 | Runs when the trigger asks to open it                                                                                                                                     |
| `onProvider`           | `(provider: string) => unknown`                                                                                                      |                                                 | Confirms with the picked provider's `value`. It may be async like `onSubmit`.                                                                                             |
| `onSubmit`             | `(values: ReauthValues) => unknown`                                                                                                  |                                                 | Checks the password or the code. It may be async: the dialog stays open and pending, and shows the error if it throws. Without it, the dialog shows only its `providers`. |
| `opened`               | `boolean`                                                                                                                            |                                                 | Opens it from the app's own state, such as a menu item                                                                                                                    |
| `orLabel`              | `string`                                                                                                                             | `"or"`                                          | Between the providers and the field                                                                                                                                       |
| `passwordLabel`        | `string`                                                                                                                             | `"Password"`                                    |                                                                                                                                                                           |
| `providerLabel`        | `(label: string) => string`                                                                                                          | `` (label) => `Continue with ${label}` ``       | A provider's button                                                                                                                                                       |
| `providers`            | `SignInProvider[]`                                                                                                                   |                                                 | Services to confirm with, such as Google or a company's single sign-on, each a button above the field                                                                     |
| `providersDescription` | `React.ReactNode`                                                                                                                    | `"Sign in again to continue."`                  | Without `onSubmit`                                                                                                                                                        |
| `submitLabel`          | `string`                                                                                                                             | `"Confirm"`                                     |                                                                                                                                                                           |
| `title`                | `React.ReactNode`                                                                                                                    | `"Confirm it's you"`                            |                                                                                                                                                                           |
| `useCodeLabel`         | `string`                                                                                                                             | `"Use your authenticator app instead"`          | Switches to the code method                                                                                                                                               |
| `usePasswordLabel`     | `string`                                                                                                                             | `"Use your password instead"`                   | Switches to the password method                                                                                                                                           |

<!-- props:end -->

## Styles API

| Selector      | Element                          |
| ------------- | -------------------------------- |
| `body`        | The content under the title      |
| `description` | The text that says what to enter |
| `account`     | The account that confirms        |
| `actions`     | The buttons at the bottom        |
