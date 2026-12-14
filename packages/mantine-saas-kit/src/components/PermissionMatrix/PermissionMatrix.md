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

| Prop              | Type                                           | Default                                              | Description                                                       |
| ----------------- | ---------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| `checkboxLabel`   | `(role: string, permission: string) => string` | `` (role, permission) => `${permission}, ${role}` `` | Accessible name of a checkbox                                     |
| `defaultValue`    | `PermissionMatrixValue`                        |                                                      |                                                                   |
| `onChange`        | `(value: PermissionMatrixValue) => void`       |                                                      |                                                                   |
| `permissionLabel` | `string`                                       | `"Permission"`                                       | Heads the permissions' column                                     |
| `permissions`     | `PermissionMatrixPermission[]`                 | required                                             | The rows, grouped by `group` in the order the groups first appear |
| `readOnly`        | `boolean`                                      |                                                      |                                                                   |
| `roles`           | `Role[]`                                       | required                                             | The columns                                                       |
| `value`           | `PermissionMatrixValue`                        |                                                      |                                                                   |
| `withBorder`      | `boolean`                                      | `true`                                               | Frames the table                                                  |

<!-- props:end -->

## Styles API

| Selector      | Element                            |
| ------------- | ---------------------------------- |
| `root`        | The wrapper                        |
| `table`       | The table                          |
| `group`       | The row that heads a group         |
| `label`       | The cell that names a permission   |
| `description` | The text under a permission's name |
