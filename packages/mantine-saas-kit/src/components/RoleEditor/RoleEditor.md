# RoleEditor

<!-- description: Creates or edits a custom role, with its name, its description and a checkbox per permission, or shows a built-in one with why it can't change -->

```tsx
import { RoleEditor } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from RoleEditor.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                     | Type                           | Default                                                  | Description                                                                                 |
| ------------------------ | ------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `cancelLabel`            | `string`                       | `"Cancel"`                                               |                                                                                             |
| `defaultValue`           | `RoleDraft`                    |                                                          | The role being edited. Without it, the editor starts a new one.                             |
| `descriptionLabel`       | `string`                       | `"Description"`                                          |                                                                                             |
| `descriptionPlaceholder` | `string`                       | `"What the role is for, so people pick the right one"`   |                                                                                             |
| `disabledReason`         | `React.ReactNode`              |                                                          | Shows the role without letting it change, such as a built-in one, and says why              |
| `errorMessage`           | `React.ReactNode`              | `"That didn't work. Try again."`                         | Shown when `onSave` throws something other than an Error                                    |
| `existingNames`          | `string[]`                     |                                                          | The other roles' names, which this one can't take, whatever their case                      |
| `nameLabel`              | `string`                       | `"Name"`                                                 |                                                                                             |
| `namePlaceholder`        | `string`                       | `"Such as Billing manager"`                              |                                                                                             |
| `nameRequiredMessage`    | `React.ReactNode`              | `"Give the role a name."`                                |                                                                                             |
| `nameTakenMessage`       | `(name: string) => ReactNode`  | `` (name) => `There's already a role called ${name}.` `` |                                                                                             |
| `newRoleLabel`           | `string`                       | `"New role"`                                             | Heads the role's column of the matrix while the name is empty                               |
| `onCancel`               | `() => void`                   |                                                          | Adds a button that leaves without saving                                                    |
| `onChange`               | `(value: RoleDraft) => void`   |                                                          |                                                                                             |
| `onSave`                 | `(role: RoleDraft) => unknown` | required                                                 | Saves the role. It may be async: the editor stays pending and shows the error if it throws. |
| `permissionLabel`        | `string`                       | `"Permission"`                                           | Heads the permissions' column of the matrix                                                 |
| `permissions`            | `PermissionMatrixPermission[]` | required                                                 | The permissions a role can have, grouped by `group`                                         |
| `permissionsLabel`       | `string`                       | `"Permissions"`                                          |                                                                                             |
| `saveLabel`              | `string`                       | `"Save role"`                                            |                                                                                             |
| `value`                  | `RoleDraft`                    |                                                          |                                                                                             |

<!-- props:end -->

## Styles API

| Selector      | Element                              |
| ------------- | ------------------------------------ |
| `root`        | The form                             |
| `fields`      | The name and the description         |
| `permissions` | The permission matrix                |
| `error`       | The error of a save that didn't work |
| `actions`     | The buttons that save and cancel     |
