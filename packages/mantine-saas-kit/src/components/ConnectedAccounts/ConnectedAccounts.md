# ConnectedAccounts

<!-- description: The services linked to an account to sign in with, such as Google or GitHub, to connect or disconnect each -->

```tsx
import { ConnectedAccounts } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## With a password

`password` adds a row for the account's password, and `onPasswordChange` its button, which opens a `ChangePassword`. An account made with a provider has none yet, so the dialog doesn't ask for the current one.

<!-- demo:password -->

## Props

<!-- props:start -->

<!-- Generated from ConnectedAccounts.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                    | Type                                                                                    | Default                                                             | Description                                                                                                                                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accounts`              | `ConnectedAccount[]`                                                                    | required                                                            | The linked accounts, matched to their row by `provider`                                                                                                                                                     |
| `changePasswordLabel`   | `string`                                                                                | `"Change"`                                                          |                                                                                                                                                                                                             |
| `changePasswordProps`   | `Omit<Partial<ChangePasswordProps>, "children" \| "onSubmit" \| "withCurrentPassword">` |                                                                     | Passed to the password's `ChangePassword`, such as its `passwordRules` and its texts                                                                                                                        |
| `changePasswordTitle`   | `string`                                                                                | `"Change your password"`                                            | The dialog's title, which also names the change button to screen readers                                                                                                                                    |
| `connectedLabel`        | `(date: string) => string`                                                              | `` (date) => `Connected ${date}` ``                                 | After the account's name                                                                                                                                                                                    |
| `connectLabel`          | `string`                                                                                | `"Connect"`                                                         |                                                                                                                                                                                                             |
| `connectProviderLabel`  | `(provider: string) => string`                                                          | `` (provider) => `Connect ${provider}` ``                           | Names a provider's connect button to screen readers                                                                                                                                                         |
| `disconnectConsequence` | `React.ReactNode`                                                                       | `"You can't sign in with this account until you connect it again."` |                                                                                                                                                                                                             |
| `disconnectLabel`       | `string`                                                                                | `"Disconnect"`                                                      |                                                                                                                                                                                                             |
| `disconnectTitle`       | `(provider: string) => string`                                                          | `` (provider) => `Disconnect ${provider}` ``                        | The confirmation's title, which also names the disconnect button to screen readers                                                                                                                          |
| `errorMessage`          | `React.ReactNode`                                                                       | `"That didn't work. Try again."`                                    | Shown when `onConnect` or `onDisconnect` throws something other than an Error                                                                                                                               |
| `notConnectedLabel`     | `string`                                                                                | `"Not connected"`                                                   | In place of the account, for a provider without one                                                                                                                                                         |
| `onConnect`             | `(provider: string) => unknown`                                                         |                                                                     | Adds a button that links an account to each provider without one, and gets its `value`. It may be async, such as while it redirects: the button stays pending and the row shows the error if it throws.     |
| `onDisconnect`          | `(account: ConnectedAccount) => unknown`                                                |                                                                     | Adds a button that unlinks each account, which asks first and may be async                                                                                                                                  |
| `onPasswordChange`      | `(values: ChangePasswordValues) => unknown`                                             |                                                                     | Adds a button to the password's row, which asks for a new password, and for the current one when the account has one. It may be async: the dialog stays open and pending, and shows the error if it throws. |
| `password`              | `AccountPassword`                                                                       |                                                                     | Adds a row for the password before the providers, which says whether the account has one                                                                                                                    |
| `passwordChangedLabel`  | `(date: string) => string`                                                              | `` (date) => `Changed ${date}` ``                                   |                                                                                                                                                                                                             |
| `passwordLabel`         | `string`                                                                                | `"Password"`                                                        |                                                                                                                                                                                                             |
| `passwordNotSetLabel`   | `string`                                                                                | `"Not set"`                                                         | In place of the date, for an account without a password                                                                                                                                                     |
| `providers`             | `SignInProvider[]`                                                                      | required                                                            | The services an account can link, a row each, as `SignInCard` takes them                                                                                                                                    |
| `setPasswordLabel`      | `string`                                                                                | `"Set a password"`                                                  | The button of an account without a password, and its dialog's title                                                                                                                                         |
| `withBorder`            | `boolean`                                                                               | `` true, false inside a `Panel` ``                                  | Frames the list                                                                                                                                                                                             |

<!-- props:end -->

## Styles API

| Selector | Element                                    |
| -------- | ------------------------------------------ |
| `root`   | The wrapper                                |
| `list`   | The frame around the providers             |
| `row`    | Each provider                              |
| `error`  | The error of a connection that didn't work |
