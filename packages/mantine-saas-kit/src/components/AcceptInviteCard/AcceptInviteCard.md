# AcceptInviteCard

<!-- description: An invitation to join a workspace, with who sent it, the role it gives and the address it went to, to accept or decline -->

```tsx
import { AcceptInviteCard } from "mantine-saas-kit";
```

## Usage

<!-- demo:usage -->

## Props

<!-- props:start -->

<!-- Generated from AcceptInviteCard.tsx by scripts/docgen.mjs: edit the JSDoc, not this table -->

| Prop             | Type                               | Default                                             | Description                                                                                               |
| ---------------- | ---------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `acceptLabel`    | `string`                           | `"Accept the invitation"`                           |                                                                                                           |
| `declineLabel`   | `string`                           | `"Decline"`                                         |                                                                                                           |
| `description`    | `React.ReactNode`                  |                                                     |                                                                                                           |
| `email`          | `string`                           |                                                     | The address the invitation went to                                                                        |
| `emailLabel`     | `string`                           | `"Invited as"`                                      |                                                                                                           |
| `errorMessage`   | `React.ReactNode`                  | `"That didn't work. Try again."`                    | Shown when a callback throws something other than an Error                                                |
| `expired`        | `boolean`                          |                                                     | Shows that the invitation can no longer be used, in place of the buttons                                  |
| `expiredMessage` | `React.ReactNode`                  | `"This invitation has expired. Ask for a new one."` |                                                                                                           |
| `invitedBy`      | `UserChipUser`                     |                                                     | Who sent the invitation                                                                                   |
| `invitedByLabel` | `string`                           | `"Invited by"`                                      |                                                                                                           |
| `memberRole`     | `React.ReactNode`                  |                                                     | The role the invitation gives, such as "Admin"                                                            |
| `onAccept`       | `() => unknown`                    | required                                            | Joins the workspace. It may be async: the button stays pending and the card shows the error if it throws. |
| `onDecline`      | `() => unknown`                    |                                                     | Turns the invitation down, which may be async like `onAccept`. Without it, there's no decline button.     |
| `roleLabel`      | `string`                           | `"Role"`                                            |                                                                                                           |
| `successMessage` | `(workspace: string) => ReactNode` | `` (workspace) => `You joined ${workspace}.` ``     | Toast once the invitation is accepted                                                                     |
| `title`          | `(workspace: string) => ReactNode` | `` (workspace) => `Join ${workspace}` ``            |                                                                                                           |
| `workspace`      | `InviteWorkspace`                  | required                                            | The workspace the invitation is to                                                                        |

<!-- props:end -->

## Styles API

| Selector      | Element                                              |
| ------------- | ---------------------------------------------------- |
| `root`        | The card                                             |
| `inner`       | The stack of the header, the details and the buttons |
| `header`      | The workspace's logo and the title                   |
| `logo`        | The workspace's logo                                 |
| `title`       | The heading                                          |
| `description` | The text under the heading                           |
| `details`     | Who invited, the role and the address                |
| `actions`     | The accept and decline buttons                       |
| `error`       | The error message                                    |
| `expired`     | The notice that the invite expired                   |
