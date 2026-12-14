# InviteMembers

<!-- description: A dialog to invite people by email with a role, which flags addresses that are wrong or already in, and counts seats -->

```tsx
import { InviteMembers } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from InviteMembers.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop                  | Type                                                                                                                                 | Default                                                                                                                | Description                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `cancelLabel`         | `string`                                                                                                                             | `"Cancel"`                                                                                                             |                                                                                                          |
| `children`            | `ReactElement<{ onClick?: ((event: MouseEvent<Element, MouseEvent>) => void); }, string \| JSXElementConstructor<any>> \| undefined` |                                                                                                                        | The trigger, usually a button, which opens the dialog on click                                           |
| `closeLabel`          | `string`                                                                                                                             | `"Close"`                                                                                                              | Accessible name of the close button                                                                      |
| `defaultRole`         | `string`                                                                                                                             | required                                                                                                               |                                                                                                          |
| `disabledReason`      | `React.ReactNode`                                                                                                                    |                                                                                                                        | Disables the trigger and shows why                                                                       |
| `emailsDescription`   | `React.ReactNode`                                                                                                                    | `"Paste a list, or press Enter after each address"`                                                                    |                                                                                                          |
| `emailsLabel`         | `string`                                                                                                                             | `"Email addresses"`                                                                                                    |                                                                                                          |
| `emailsPlaceholder`   | `string`                                                                                                                             | `"name@company.com"`                                                                                                   |                                                                                                          |
| `errorMessage`        | `React.ReactNode`                                                                                                                    | `"That didn't work. Try again."`                                                                                       | Shown when `onSubmit` throws something other than an Error                                               |
| `existingEmails`      | `string[]`                                                                                                                           |                                                                                                                        | Addresses already in the workspace or invited, which can't be invited again                              |
| `existingEmailsLabel` | `(emails: string[]) => string`                                                                                                       | `` (emails) => `${emails.join(", ")} ${emails.length === 1 ? "is" : "are"} already in the workspace or invited.` ``    |                                                                                                          |
| `invalidEmailsLabel`  | `(emails: string[]) => string`                                                                                                       | `` (emails) => `${emails.join(", ")} ${emails.length === 1 ? "isn't an email address" : "aren't email addresses"}.` `` |                                                                                                          |
| `onClose`             | `() => void`                                                                                                                         |                                                                                                                        |                                                                                                          |
| `onOpen`              | `() => void`                                                                                                                         |                                                                                                                        | Runs when the trigger asks to open it                                                                    |
| `onSubmit`            | `(invite: { emails: string[]; role: string; }) => unknown`                                                                           | required                                                                                                               | Sends the invites. It may be async: the dialog stays open and pending, and shows the error if it throws. |
| `opened`              | `boolean`                                                                                                                            |                                                                                                                        | Opens it from the app's own state, such as a menu item                                                   |
| `overSeatsLabel`      | `(count: number, formatted: string) => string`                                                                                       | `"That's 2 seats more than your plan has. Remove some addresses or add seats."`                                        | Shown when the invites exceed the seats left, with how many too many                                     |
| `roleLabel`           | `string`                                                                                                                             | `"Role"`                                                                                                               |                                                                                                          |
| `roles`               | `MemberRole[]`                                                                                                                       | required                                                                                                               |                                                                                                          |
| `seats`               | `{ used: number; total: number; }`                                                                                                   |                                                                                                                        | Says how many seats the invites leave, and refuses more than the plan has                                |
| `seatsLeftLabel`      | `(left: number, total: number, formattedLeft: string, formattedTotal: string) => string`                                             | `` (left, total, formattedLeft, formattedTotal) => `You'll have ${formattedLeft} of ${formattedTotal} seats left.` ``  |                                                                                                          |
| `submitLabel`         | `(count: number, formatted: string) => string`                                                                                       | `` (count, formatted) => count === 0 ? "Send invites" : count === 1 ? "Send 1 invite" : `Send ${formatted} invites` `` |                                                                                                          |
| `title`               | `React.ReactNode`                                                                                                                    | `"Invite members"`                                                                                                     |                                                                                                          |

<!-- props:end -->

## Styles API

| Selector  | Element                     |
| --------- | --------------------------- |
| `body`    | The content under the title |
| `seats`   | The seats the invites leave |
| `actions` | The cancel and send buttons |
