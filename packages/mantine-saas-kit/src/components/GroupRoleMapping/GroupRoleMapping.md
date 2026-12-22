# GroupRoleMapping

<!-- description: The role each identity provider group gives its people, as single sign-on or SCIM sends them, to map a group, change its role or stop mapping it -->

```tsx
import { GroupRoleMapping } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from GroupRoleMapping.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                                 | Default                                                                                | Description                                                                                                            |
| --------------------- | ------------------------------------ | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `addLabel`            | `string`                             | `"Map group"`                                                                          |                                                                                                                        |
| `defaultValue`        | `GroupMapping[]`                     |                                                                                        |                                                                                                                        |
| `emptyLabel`          | `React.ReactNode`                    | `"No groups mapped yet"`                                                               | Shown while no group is mapped                                                                                         |
| `errorMessage`        | `React.ReactNode`                    | `"That didn't work. Try again."`                                                       | Shown when `onChange` throws something other than an Error                                                             |
| `groupLabel`          | `string`                             | `"Group"`                                                                              |                                                                                                                        |
| `groupPlaceholder`    | `string`                             | `"Pick a group"`                                                                       |                                                                                                                        |
| `groups`              | `IdentityGroup[]`                    | required                                                                               | The identity provider's groups. Those without a mapping are the ones to pick from.                                     |
| `nothingFoundMessage` | `React.ReactNode`                    | `"No group found"`                                                                     | Shown when a search, of the list or of the groups to map, matches no group                                             |
| `onChange`            | `(value: GroupMapping[]) => unknown` |                                                                                        | Saves a change. It may be async: the row or the form stays pending, and shows the error if it throws.                  |
| `readOnly`            | `boolean`                            |                                                                                        | Leaves out the role selects, the remove buttons and the form                                                           |
| `removeConsequence`   | `React.ReactNode`                    | `"At the next sync, its people lose this role unless another group gives it to them."` |                                                                                                                        |
| `removeLabel`         | `(group: string) => string`          | `` (group) => `Stop mapping ${group}` ``                                               | Names the button and its confirmation                                                                                  |
| `roleLabel`           | `string`                             | `"Role"`                                                                               |                                                                                                                        |
| `rolePlaceholder`     | `string`                             | `"Pick a role"`                                                                        |                                                                                                                        |
| `roles`               | `Role[]`                             | required                                                                               | What a group can give. A locked role, such as the owner's, can't be given, and a mapping that has it can't be changed. |
| `roleSelectLabel`     | `(group: string) => string`          | `` (group) => `Role of ${group}` ``                                                    | Accessible name of a mapping's role                                                                                    |
| `searchable`          | `boolean`                            | `true from 8 mappings`                                                                 | Adds a search box over the mapped groups                                                                               |
| `searchPlaceholder`   | `string`                             | `"Search groups"`                                                                      |                                                                                                                        |
| `value`               | `GroupMapping[]`                     |                                                                                        |                                                                                                                        |
| `withBorder`          | `boolean`                            | `` true, false inside a `Panel` ``                                                     | Frames the list                                                                                                        |

<!-- props:end -->

## Styles API

| Selector | Element                                    |
| -------- | ------------------------------------------ |
| `root`   | The wrapper                                |
| `list`   | The frame around the mapped groups         |
| `row`    | Each mapped group                          |
| `empty`  | The message shown while no group is mapped |
| `error`  | The error of a change that didn't work     |
| `form`   | The fields and the button that map a group |
