# MembersTable

<!-- description: A workspace's members and invites, with their roles, status and two-step, and a menu on each row -->

```tsx
import { MembersTable } from "mantine-blocks";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from MembersTable.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                      | Type                                                 | Default                                                                   | Description                                                                                                                       |
| ------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `actionsLabel`            | `string`                                             | `"Actions"`                                                               | Accessible name of the actions column                                                                                             |
| `columnsKey`              | `string`                                             |                                                                           | Keeps the order and visibility of the columns in the preferences under this key, where `ColumnsMenu` and `SavedViews` change them |
| `currentUserId`           | `string \| number`                                   |                                                                           | Their own row can't change its role or be removed                                                                                 |
| `errorMessage`            | `React.ReactNode`                                    | `"That didn't work. Try again."`                                          | Shown when a callback throws something other than an Error                                                                        |
| `inlineRowActions`        | `number`                                             | `3`                                                                       | How many actions a row shows as buttons. When a row on the page has more, every row shows one menu of all its actions.            |
| `lastActiveLabel`         | `string`                                             | `"Last active"`                                                           |                                                                                                                                   |
| `memberLabel`             | `string`                                             | `"Member"`                                                                |                                                                                                                                   |
| `members`                 | `WorkspaceMember[]`                                  | required                                                                  |                                                                                                                                   |
| `moreActionsLabel`        | `string`                                             | `"More actions"`                                                          | Accessible name of the button that opens a row's menu                                                                             |
| `noMatchText`             | `string`                                             | `"Nothing matches these filters"`                                         | Shown in place of `noRecordsText` while the `FilterScope` around it has filters                                                   |
| `onRemove`                | `(member: WorkspaceMember) => unknown`               |                                                                           | Adds a menu item to other members, which asks first and may be async                                                              |
| `onResendInvite`          | `(member: WorkspaceMember) => unknown`               |                                                                           | Adds a menu item to invited members, which may be async                                                                           |
| `onResetTwoStep`          | `(member: WorkspaceMember) => unknown`               |                                                                           | Adds a menu item to members with two-step on, which asks first and may be async                                                   |
| `onRevokeInvite`          | `(member: WorkspaceMember) => unknown`               |                                                                           | Adds a menu item to invited members, which asks first and may be async                                                            |
| `onRoleChange`            | `(member: WorkspaceMember, role: string) => unknown` |                                                                           | Changes a role from its row. It may be async: the row shows the new role until it settles, and the error if it throws.            |
| `ownRoleReason`           | `React.ReactNode`                                    | `"Someone else has to change your role"`                                  | Why the user's own role can't change                                                                                              |
| `removeConsequence`       | `(name: string) => ReactNode`                        | `` (name) => `${name} loses access straight away.` ``                     |                                                                                                                                   |
| `removeLabel`             | `(name: string) => string`                           | `` (name) => `Remove ${name} from the workspace` ``                       |                                                                                                                                   |
| `resendInviteLabel`       | `(name: string) => string`                           | `` (name) => `Resend the invite of ${name}` ``                            |                                                                                                                                   |
| `resetTwoStepConsequence` | `React.ReactNode`                                    | `"They set it up again the next time they sign in."`                      |                                                                                                                                   |
| `resetTwoStepLabel`       | `(name: string) => string`                           | `` (name) => `Reset two-step of ${name}` ``                               |                                                                                                                                   |
| `revokeInviteConsequence` | `React.ReactNode`                                    | `"The link in the email stops working. You can invite them again later."` |                                                                                                                                   |
| `revokeInviteLabel`       | `(name: string) => string`                           | `` (name) => `Revoke the invite of ${name}` ``                            |                                                                                                                                   |
| `roleLabel`               | `string`                                             | `"Role"`                                                                  |                                                                                                                                   |
| `roles`                   | `MemberRole[]`                                       | required                                                                  |                                                                                                                                   |
| `roleSelectLabel`         | `(name: string) => string`                           | `` (name) => `Role of ${name}` ``                                         | Accessible name of a row's role                                                                                                   |
| `statusLabel`             | `string`                                             | `"Status"`                                                                |                                                                                                                                   |
| `statusLabels`            | `Record<MemberStatus, string>`                       | `{ active: "Active", invited: "Invited", suspended: "Suspended" }`        |                                                                                                                                   |
| `statusNamespace`         | `string`                                             | `"member"`                                                                | Colours come from `BlocksProvider`'s `statuses` under this name                                                                   |
| `twoStepLabel`            | `string`                                             | `"Two-step"`                                                              |                                                                                                                                   |
| `twoStepOffLabel`         | `string`                                             | `"Off"`                                                                   |                                                                                                                                   |
| `twoStepOnLabel`          | `string`                                             | `"On"`                                                                    |                                                                                                                                   |
| `youLabel`                | `string`                                             | `"You"`                                                                   | After the user's own name                                                                                                         |

<!-- props:end -->
