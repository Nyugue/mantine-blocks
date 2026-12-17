# RoleEditor

<!-- description: A dialog that creates or edits a custom role, with its name, its description and a checkbox per permission, or shows a built-in one with why it can't change -->

```tsx
import { RoleEditor } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RoleEditor.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                     | Type                                                                                                                                 | Default                                                  | Description                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `cancelLabel`            | `string`                                                                                                                             | `"Cancel"`                                               |                                                                                                                                               |
| `children`               | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                          | The trigger, usually a button, which opens the dialog on click. Without one, and without `opened`, a button labelled with the title opens it. |
| `closeLabel`             | `string`                                                                                                                             | `"Close"`                                                | Accessible name of the close button                                                                                                           |
| `createTitle`            | `React.ReactNode`                                                                                                                    | `"New role"`                                             | The title in `"create"` mode                                                                                                                  |
| `defaultValues`          | `RoleDraft`                                                                                                                          |                                                          | The role being edited, or a new role's starting values                                                                                        |
| `descriptionLabel`       | `string`                                                                                                                             | `"Description"`                                          |                                                                                                                                               |
| `descriptionPlaceholder` | `string`                                                                                                                             | `"What the role is for, so people pick the right one"`   |                                                                                                                                               |
| `editTitle`              | `React.ReactNode`                                                                                                                    | `"Edit role"`                                            | The title in `"edit"` mode                                                                                                                    |
| `errorMessage`           | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                         | Shown when `onSubmit` throws something other than an Error                                                                                    |
| `existingNames`          | `string[]`                                                                                                                           |                                                          | The roles' names, which this one can't take, whatever their case. In `"edit"` mode, its own saved name stays free.                            |
| `mode`                   | `"create" \| "edit"`                                                                                                                 | required                                                 | Creates a role, or edits the one in `defaultValues`                                                                                           |
| `nameLabel`              | `string`                                                                                                                             | `"Name"`                                                 |                                                                                                                                               |
| `namePlaceholder`        | `string`                                                                                                                             | `"Such as Billing manager"`                              |                                                                                                                                               |
| `nameRequiredMessage`    | `React.ReactNode`                                                                                                                    | `"Give the role a name."`                                |                                                                                                                                               |
| `nameTakenMessage`       | `(name: string) => ReactNode`                                                                                                        | `` (name) => `There's already a role called ${name}.` `` |                                                                                                                                               |
| `newRoleLabel`           | `string`                                                                                                                             | `"New role"`                                             | Heads the role's column of the matrix while the name is empty                                                                                 |
| `onClose`                | `() => void`                                                                                                                         |                                                          |                                                                                                                                               |
| `onOpen`                 | `() => void`                                                                                                                         |                                                          | Runs when the trigger asks to open it                                                                                                         |
| `onSubmit`               | `(role: RoleDraft) => unknown`                                                                                                       | required                                                 | Saves the role. It may be async: the dialog stays open and pending, and shows the error if it throws.                                         |
| `opened`                 | `boolean`                                                                                                                            |                                                          | Opens it from the app's own state, such as a menu item                                                                                        |
| `permissionLabel`        | `string`                                                                                                                             | `"Permission"`                                           | Heads the permissions' column of the matrix                                                                                                   |
| `permissions`            | `PermissionMatrixPermission[]`                                                                                                       | required                                                 | The permissions a role can have, grouped by `group`                                                                                           |
| `permissionsLabel`       | `string`                                                                                                                             | `"Permissions"`                                          |                                                                                                                                               |
| `readOnlyReason`         | `React.ReactNode`                                                                                                                    |                                                          | Shows the role without letting it change, such as a built-in one, and says why                                                                |
| `saveLabel`              | `string`                                                                                                                             | `"Save role"`                                            |                                                                                                                                               |

<!-- props:end -->

## Styles API

| Selector      | Element                              |
| ------------- | ------------------------------------ |
| `body`        | The fields, the matrix and the error |
| `fields`      | The name and the description         |
| `permissions` | The permission matrix                |
| `error`       | The error of a save that didn't work |
| `actions`     | The buttons at the bottom            |
