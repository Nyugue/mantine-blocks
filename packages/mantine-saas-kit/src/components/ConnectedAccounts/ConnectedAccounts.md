# ConnectedAccounts

<!-- description: The services linked to an account to sign in with, such as Google or GitHub, to connect or disconnect each -->

```tsx
import { ConnectedAccounts } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ConnectedAccounts.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                    | Type                                     | Default                                                             | Description                                                                                                                                                                                             |
| ----------------------- | ---------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accounts`              | `ConnectedAccount[]`                     | required                                                            | The linked accounts, matched to their row by `provider`                                                                                                                                                 |
| `connectedLabel`        | `(date: string) => string`               | `` (date) => `Connected ${date}` ``                                 | After the account's name                                                                                                                                                                                |
| `connectLabel`          | `string`                                 | `"Connect"`                                                         |                                                                                                                                                                                                         |
| `connectProviderLabel`  | `(provider: string) => string`           | `` (provider) => `Connect ${provider}` ``                           | Names a provider's connect button to screen readers                                                                                                                                                     |
| `disconnectConsequence` | `React.ReactNode`                        | `"You can't sign in with this account until you connect it again."` |                                                                                                                                                                                                         |
| `disconnectLabel`       | `string`                                 | `"Disconnect"`                                                      |                                                                                                                                                                                                         |
| `disconnectTitle`       | `(provider: string) => string`           | `` (provider) => `Disconnect ${provider}` ``                        | The confirmation's title, which also names the disconnect button to screen readers                                                                                                                      |
| `errorMessage`          | `React.ReactNode`                        | `"That didn't work. Try again."`                                    | Shown when `onConnect` or `onDisconnect` throws something other than an Error                                                                                                                           |
| `notConnectedLabel`     | `string`                                 | `"Not connected"`                                                   | In place of the account, for a provider without one                                                                                                                                                     |
| `onConnect`             | `(provider: string) => unknown`          |                                                                     | Adds a button that links an account to each provider without one, and gets its `value`. It may be async, such as while it redirects: the button stays pending and the row shows the error if it throws. |
| `onDisconnect`          | `(account: ConnectedAccount) => unknown` |                                                                     | Adds a button that unlinks each account, which asks first and may be async                                                                                                                              |
| `providers`             | `SignInProvider[]`                       | required                                                            | The services an account can link, a row each, as `SignInCard` takes them                                                                                                                                |
| `withBorder`            | `boolean`                                | `true`                                                              | Frames the list                                                                                                                                                                                         |

<!-- props:end -->

## Styles API

| Selector | Element                                    |
| -------- | ------------------------------------------ |
| `root`   | The wrapper                                |
| `list`   | The frame around the providers             |
| `row`    | Each provider                              |
| `error`  | The error of a connection that didn't work |
