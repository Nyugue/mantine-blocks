# PasskeysList

<!-- description: The passkeys that sign in to an account, with when each was added and last used, to add, rename or remove them -->

```tsx
import { PasskeysList } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PasskeysList.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                | Type                                          | Default                                           | Description                                                                                                                                                       |
| ------------------- | --------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `addLabel`          | `string`                                      | `"Add a passkey"`                                 |                                                                                                                                                                   |
| `createdLabel`      | `(date: string) => string`                    | `` (date) => `Added ${date}` ``                   | The date it was added, formatted                                                                                                                                  |
| `emptyLabel`        | `React.ReactNode`                             | `"No passkeys yet"`                               | Shown while there's no passkey                                                                                                                                    |
| `errorMessage`      | `React.ReactNode`                             | `"That didn't work. Try again."`                  | Shown when a handler throws something other than an Error                                                                                                         |
| `lastUsedLabel`     | `(date: string) => string`                    | `` (date) => `Last used ${date}` ``               | How long ago it was last used, or its date before the page loads                                                                                                  |
| `nameLabel`         | `string`                                      | `"Name"`                                          | Label of the dialog's field                                                                                                                                       |
| `onAdd`             | `() => unknown`                               |                                                   | Adds a button that registers a passkey, through the app's WebAuthn ceremony. It may be async: the button stays pending and the list shows the error if it throws. |
| `onRemove`          | `(passkey: Passkey) => unknown`               |                                                   | Adds a button that removes each passkey, which asks first and may be async                                                                                        |
| `onRename`          | `(passkey: Passkey, name: string) => unknown` |                                                   | Adds a button that renames each passkey in a dialog, which may be async                                                                                           |
| `passkeys`          | `Passkey[]`                                   | required                                          |                                                                                                                                                                   |
| `removeConsequence` | `React.ReactNode`                             | `"You can't sign in with this passkey any more."` |                                                                                                                                                                   |
| `removeLabel`       | `(name: string) => string`                    | `` (name) => `Remove ${name}` ``                  | Names the button and its confirmation                                                                                                                             |
| `renameLabel`       | `(name: string) => string`                    | `` (name) => `Rename ${name}` ``                  | Names the button and its dialog                                                                                                                                   |
| `saveLabel`         | `string`                                      | `"Save"`                                          | The dialog's confirm button                                                                                                                                       |
| `withBorder`        | `boolean`                                     | `` true, false inside a `Panel` ``                | Frames the list                                                                                                                                                   |

<!-- props:end -->

## Styles API

| Selector  | Element                                    |
| --------- | ------------------------------------------ |
| `root`    | The wrapper                                |
| `list`    | The frame around the passkeys              |
| `row`     | Each passkey                               |
| `empty`   | The message shown while there's no passkey |
| `error`   | The error of an addition that didn't work  |
| `actions` | The button that adds a passkey             |
