# RemoveMember

<!-- description: Dialog that removes someone from the workspace and hands what they own to another member -->

```tsx
import { RemoveMember } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RemoveMember.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                                                                                                                                 | Default                                                        | Description                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `cancelLabel`         | `string`                                                                                                                             | `"Cancel"`                                                     |                                                                                                                        |
| `children`            | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                                | The trigger, usually a button, which opens the dialog on click                                                         |
| `closeLabel`          | `string`                                                                                                                             | `"Close"`                                                      | Accessible name of the close button                                                                                    |
| `confirmLabel`        | `string`                                                                                                                             | `"Remove member"`                                              |                                                                                                                        |
| `consequence`         | `(name: string) => ReactNode`                                                                                                        | `` (name) => `${name} loses access straight away.` ``          | What removing does, from their name                                                                                    |
| `disabledReason`      | `React.ReactNode`                                                                                                                    |                                                                | Disables the trigger and shows why                                                                                     |
| `errorMessage`        | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                               | Shown when `onRemove` throws something other than an Error                                                             |
| `member`              | `WorkspaceMember`                                                                                                                    | required                                                       | Who leaves the workspace                                                                                               |
| `onClose`             | `() => void`                                                                                                                         |                                                                |                                                                                                                        |
| `onOpen`              | `() => void`                                                                                                                         |                                                                | Runs when the trigger asks to open it                                                                                  |
| `onRemove`            | `(details: RemoveMemberDetails) => unknown`                                                                                          | required                                                       | Removes the member. It may be async: the dialog stays open and pending, and shows the error if it throws.              |
| `opened`              | `boolean`                                                                                                                            |                                                                | Opens it from the app's own state, such as a menu item                                                                 |
| `title`               | `React.ReactNode`                                                                                                                    | `"Remove member"`                                              |                                                                                                                        |
| `transferDescription` | `React.ReactNode`                                                                                                                    | `"Everything they own in the workspace moves to this member."` |                                                                                                                        |
| `transferLabel`       | `string`                                                                                                                             | `"Transfer their work to"`                                     |                                                                                                                        |
| `transferPlaceholder` | `string`                                                                                                                             | `"Pick a member"`                                              |                                                                                                                        |
| `transferTo`          | `WorkspaceMember[]`                                                                                                                  |                                                                | Who can receive what they own, such as reports and API keys. While it lists anyone but `member`, one has to be picked. |

<!-- props:end -->

## Styles API

| Selector      | Element                               |
| ------------- | ------------------------------------- |
| `body`        | The content under the title           |
| `member`      | Who is removed                        |
| `consequence` | What removing does                    |
| `transfer`    | The member who receives what they own |
| `actions`     | The buttons at the bottom             |
| `error`       | The error message                     |
