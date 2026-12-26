# ChangePassword

<!-- description: Dialog that asks a signed-in user for a new password, and for the current one first when the account has one -->

```tsx
import { ChangePassword } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from ChangePassword.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                     | Type                                                                                                                                 | Default                                     | Description                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `cancelLabel`            | `string`                                                                                                                             | `"Cancel"`                                  |                                                                                                                      |
| `children`               | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                             | The trigger, usually a button, which opens the dialog on click                                                       |
| `closeLabel`             | `string`                                                                                                                             | `"Close"`                                   | Accessible name of the close button                                                                                  |
| `currentPasswordLabel`   | `string`                                                                                                                             | `"Current password"`                        |                                                                                                                      |
| `description`            | `React.ReactNode`                                                                                                                    |                                             |                                                                                                                      |
| `email`                  | `string`                                                                                                                             |                                             | The account's email, which password managers save with the new password                                              |
| `errorMessage`           | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`            | Shown when `onSubmit` throws something other than an Error                                                           |
| `missingPasswordMessage` | `React.ReactNode`                                                                                                                    | `"Enter your current password"`             |                                                                                                                      |
| `onClose`                | `() => void`                                                                                                                         |                                             |                                                                                                                      |
| `onOpen`                 | `() => void`                                                                                                                         |                                             | Runs when the trigger asks to open it                                                                                |
| `onSubmit`               | `(values: ChangePasswordValues) => unknown`                                                                                          | required                                    | Saves the new password. It may be async: the dialog stays open and pending, and shows the error if it throws.        |
| `opened`                 | `boolean`                                                                                                                            |                                             | Opens it from the app's own state, such as a menu item                                                               |
| `passwordLabel`          | `string`                                                                                                                             | `"New password"`                            |                                                                                                                      |
| `passwordRules`          | `PasswordRule[]`                                                                                                                     |                                             | Listed under the new password, which must meet them all, such as `passwordRules.minLength(12)`                       |
| `submitLabel`            | `string`                                                                                                                             | `"Save the password"`                       |                                                                                                                      |
| `successMessage`         | `React.ReactNode`                                                                                                                    |                                             | A toast once the password is saved                                                                                   |
| `title`                  | `React.ReactNode`                                                                                                                    | `"Change your password"`                    |                                                                                                                      |
| `weakPasswordMessage`    | `React.ReactNode`                                                                                                                    | `"Choose a password that meets every rule"` | Shown when the new password misses a rule                                                                            |
| `withCurrentPassword`    | `boolean`                                                                                                                            | `true`                                      | Asks for the current password first. Leave it out for an account without one, such as one that signs in with Google. |

<!-- props:end -->

## Styles API

| Selector      | Element                           |
| ------------- | --------------------------------- |
| `body`        | The content under the title       |
| `description` | The text over the fields          |
| `actions`     | The buttons at the bottom         |
| `error`       | The alert shown when saving fails |
