# ShortcutsDialog

<!-- description: Lists every keyboard shortcut that useShortcut and useShortcutScope register, and opens on ? -->

```tsx
import { ShortcutsDialog, useShortcut, useShortcutScope } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ShortcutsDialog.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                                                                                                                                 | Default                     | Description                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | -------------------------------------------------------------------------------------------- |
| `children`            | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                             | A trigger, such as a help button, which opens the dialog on click                            |
| `closeLabel`          | `string`                                                                                                                             | `"Close"`                   | Accessible name of the close button                                                          |
| `onClose`             | `() => void`                                                                                                                         |                             |                                                                                              |
| `onOpen`              | `() => void`                                                                                                                         |                             | Runs when the trigger asks to open it                                                        |
| `opened`              | `boolean`                                                                                                                            |                             | Opens it from the app's own state, such as a menu item                                       |
| `shortcut`            | `Shortcut \| null`                                                                                                                   | `"?"`                       | Opens the dialog, which then lists itself. `null` leaves opening to the trigger or `opened`. |
| `shortcutDescription` | `string`                                                                                                                             | `"Show keyboard shortcuts"` | Describes the dialog's own shortcut in the list                                              |
| `title`               | `React.ReactNode`                                                                                                                    | `"Keyboard shortcuts"`      |                                                                                              |

<!-- props:end -->

## Styles API

| Selector       | Element                           |
| -------------- | --------------------------------- |
| `sections`     | The groups of shortcuts           |
| `section`      | A group of shortcuts              |
| `sectionLabel` | A group's name                    |
| `item`         | A shortcut's description and keys |

It also takes `Modal`'s selectors, such as `content` and `body`.
