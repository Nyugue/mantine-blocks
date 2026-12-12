# UserMenu

<!-- description: The signed-in user's avatar, opening a menu with the app's items, the theme, keyboard shortcuts and sign out -->

```tsx
import { UserMenu } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from UserMenu.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop               | Type                             | Default                                         | Description                                                                               |
| ------------------ | -------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `children`         | `React.ReactNode`                |                                                 | The app's own items, as Mantine's `Menu.Item`                                             |
| `colorSchemeLabel` | `string`                         | `"Theme"`                                       |                                                                                           |
| `darkLabel`        | `string`                         | `"Dark"`                                        |                                                                                           |
| `errorMessage`     | `React.ReactNode`                | `"That didn't work. Try again."`                | Shown when `onSignOut` throws something other than an Error                               |
| `lightLabel`       | `string`                         | `"Light"`                                       |                                                                                           |
| `onSignOut`        | `() => unknown`                  |                                                 | Adds a sign-out item. The menu stays open while it runs and shows the error if it throws. |
| `shortcutsLabel`   | `string`                         | `"Keyboard shortcuts"`                          | Opens the `ShortcutsDialog`, shown while one is mounted                                   |
| `signOutLabel`     | `string`                         | `"Sign out"`                                    |                                                                                           |
| `systemLabel`      | `string`                         | `"System"`                                      |                                                                                           |
| `targetLabel`      | `(user: UserChipUser) => string` | `` (user) => `Account menu for ${user.name}` `` | Accessible name of the avatar button                                                      |
| `user`             | `UserChipUser`                   | required                                        | The signed-in user, shown as the menu's avatar and at its top                             |
| `withColorScheme`  | `boolean`                        | `true`                                          | Shows a light, dark and system theme switch                                               |
| `withName`         | `boolean`                        |                                                 | Shows the name beside the avatar, in a button as wide as its container                    |

<!-- props:end -->

## Styles API

| Selector      | Element                                            |
| ------------- | -------------------------------------------------- |
| `trigger`     | The avatar's button, or the name's with `withName` |
| `header`      | The user at the top of the menu                    |
| `colorScheme` | The theme's label and switch                       |

It also takes `Menu`'s selectors, such as `dropdown` and `item`.
