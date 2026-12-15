# SessionsList

<!-- description: The devices signed in to an account, with when each was last active, to sign them out one by one or all at once -->

```tsx
import { SessionsList } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from SessionsList.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                      | Type                            | Default                                      | Description                                                                                                                                      |
| ------------------------- | ------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `currentLabel`            | `string`                        | `"This device"`                              | Instead of the last activity, on the current session                                                                                             |
| `errorMessage`            | `React.ReactNode`               | `"That didn't work. Try again."`             | Shown when `onRevoke` throws something other than an Error                                                                                       |
| `onRevoke`                | `(session: Session) => unknown` |                                              | Adds a sign-out button to every session but the current one. It may be async: the button stays pending and the row shows the error if it throws. |
| `onRevokeOthers`          | `() => unknown`                 |                                              | Adds a confirmed action that signs out every session but the current one, which may be async                                                     |
| `revokeOthersConsequence` | `React.ReactNode`               | `"Every other device has to sign in again."` |                                                                                                                                                  |
| `revokeOthersLabel`       | `string`                        | `"Sign out of all other devices"`            | The button and the confirmation's title                                                                                                          |
| `revokeSessionLabel`      | `(device: string) => string`    | `` (device) => `Sign out of ${device}` ``    | Names a session's sign-out button to screen readers                                                                                              |
| `sessions`                | `Session[]`                     | required                                     |                                                                                                                                                  |
| `signOutLabel`            | `string`                        | `"Sign out"`                                 | A session's sign-out button                                                                                                                      |
| `withBorder`              | `boolean`                       | `true`                                       | Frames the list                                                                                                                                  |

<!-- props:end -->

## Styles API

| Selector  | Element                                      |
| --------- | -------------------------------------------- |
| `root`    | The wrapper                                  |
| `list`    | The frame around the sessions                |
| `row`     | Each session                                 |
| `error`   | The error of a sign-out that didn't work     |
| `actions` | The button that signs out every other device |
