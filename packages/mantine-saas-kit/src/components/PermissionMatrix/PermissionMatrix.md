# PermissionMatrix

<!-- description: What each role can do, as a checkbox per role and permission, grouped by area -->

```tsx
import { PermissionMatrix } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from PermissionMatrix.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop              | Type                                           | Default                                              | Description                                                                                                                          |
| ----------------- | ---------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `checkboxLabel`   | `(role: string, permission: string) => string` | `` (role, permission) => `${permission}, ${role}` `` | Accessible name of a checkbox                                                                                                        |
| `defaultValue`    | `PermissionMatrixValue`                        |                                                      |                                                                                                                                      |
| `errorMessage`    | `React.ReactNode`                              | `"That didn't work. Try again."`                     | Shown when `onChange` throws something other than an Error                                                                           |
| `onChange`        | `(value: PermissionMatrixValue) => unknown`    |                                                      | Saves a change. It may be async: the checkbox shows its new value and stays pending, and goes back and shows the error if it throws. |
| `permissionLabel` | `string`                                       | `"Permission"`                                       | Heads the permissions' column                                                                                                        |
| `permissions`     | `PermissionMatrixPermission[]`                 | required                                             | The rows, grouped by `group` in the order the groups first appear                                                                    |
| `readOnly`        | `boolean`                                      |                                                      |                                                                                                                                      |
| `roleLabel`       | `string`                                       | `"Role"`                                             | Labels the select that shows one role at a time in a narrow container                                                                |
| `roles`           | `Role[]`                                       | required                                             | The columns                                                                                                                          |
| `value`           | `PermissionMatrixValue`                        |                                                      |                                                                                                                                      |
| `withBorder`      | `boolean`                                      | `` true, false inside a `Panel` ``                   | Frames the table                                                                                                                     |

<!-- props:end -->

## Styles API

| Selector      | Element                                |
| ------------- | -------------------------------------- |
| `root`        | The wrapper                            |
| `table`       | The table                              |
| `group`       | The row that heads a group             |
| `label`       | The cell that names a permission       |
| `description` | The text under a permission's name     |
| `error`       | The error of a change that didn't work |
